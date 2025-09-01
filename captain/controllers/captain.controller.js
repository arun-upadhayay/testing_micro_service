import captainModel from '../models/captain.model.js';
import blacklisttokenModel from '../models/blacklisttoken.model.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { subscribeToQueue } from '../service/rabbit.js';

const pendingRequests = [];

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingCaptain = await captainModel.findOne({ email });
        if (existingCaptain) {
            return res.status(400).json({ message: 'Captain already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newCaptain = new captainModel({ name, email, password: hashedPassword });

        await newCaptain.save();

        const token = jwt.sign({ id: newCaptain._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.cookie('token', token);
        delete newCaptain._doc.password;

        res.status(201).send({ token, newCaptain });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const captain = await captainModel.findOne({ email }).select('+password');
        if (!captain) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        const isMatch = await bcrypt.compare(password, captain.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        const token = jwt.sign({ id: captain._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.cookie('token', token);
        delete captain._doc.password;

        res.send({ token, captain });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const logout = async (req, res) => {
    try {
        const token = req.cookies.token;
        await blacklisttokenModel.create({ token });
        res.clearCookie('token');
        res.send({ message: 'Captain logged out successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const profile = (req, res) => {
    try {
        res.send(req.captain);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const toggleAvailability = async (req, res) => {
    try {
        const captain = await captainModel.findById(req.captain._id);
        captain.isAvailable = !captain.isAvailable;
        await captain.save();
        res.send(captain);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const waitForNewRide = async (req, res) => {
    req.setTimeout(30000, () => res.status(204).end());
    pendingRequests.push(res);
};

subscribeToQueue('new-ride', (data) => {
    const rideData = JSON.parse(data);
    pendingRequests.forEach(res => res.json(rideData));
    pendingRequests.length = 0;
});
