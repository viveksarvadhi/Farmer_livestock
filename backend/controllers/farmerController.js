const { Farmer, Notification } = require('../models');
const { hashPassword, comparePassword } = require('../utils/authUtils');

const getProfile = async (req, res) => {
    try {
        // req.user is set by authentication middleware
        res.json({
            success: true,
            farmer: req.user
        });
    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({ success: false, message: 'Server error fetching profile' });
    }
};

const registerDeviceToken = async (req, res) => {
    try {
        const { token } = req.body;
        const farmerId = req.user.id;

        if (!token) {
            return res.status(400).json({ 
                success: false, 
                message: 'Device token is required' 
            });
        }

        // Update farmer's device token
        await Farmer.update(
            { deviceToken: token },
            { where: { id: farmerId } }
        );

        console.log(`Device token registered for farmer ${farmerId}`);

        res.json({
            success: true,
            message: 'Device token registered successfully'
        });
    } catch (error) {
        console.error('Device token registration error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to register device token' 
        });
    }
};

const updateVetInfo = async (req, res) => {
    try {
        const { vetName, vetPhone, vetEmail } = req.body;
        const farmerId = req.user.id;

        const updateData = {};
        if (vetName !== undefined) updateData.vetName = vetName;
        if (vetPhone !== undefined) updateData.vetPhone = vetPhone;
        if (vetEmail !== undefined) updateData.vetEmail = vetEmail;

        await Farmer.update(updateData, { where: { id: farmerId } });

        const farmer = await Farmer.findByPk(farmerId);

        res.json({
            success: true,
            message: 'Vet information updated successfully',
            farmer
        });
    } catch (error) {
        console.error('Update vet info error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to update vet information' 
        });
    }
};

const updateProfile = async (req, res) => {
    const fs = require('fs');
    try {
        const { name, phone, location, state } = req.body;
        const profilePhoto = req.file;
        const farmerId = req.user.id;

        // Validation
        if (!name || !name.trim()) {
            if (profilePhoto) fs.unlinkSync(profilePhoto.path);
            return res.status(400).json({ 
                success: false,
                message: 'Name is required' 
            });
        }

        // Find farmer
        const farmer = await Farmer.findByPk(farmerId);
        if (!farmer) {
            if (profilePhoto) fs.unlinkSync(profilePhoto.path);
            return res.status(404).json({ 
                success: false,
                message: 'Farmer not found' 
            });
        }

        // Prepare update data
        const updateData = {};
        if (name && name.trim()) updateData.name = name.trim();
        if (phone !== undefined && phone !== null) updateData.phone = phone.trim() || null;
        if (location !== undefined && location !== null) updateData.location = location.trim() || null;
        if (state !== undefined && state !== null) updateData.state = state.trim() || null;

        // Handle profile photo
        if (profilePhoto) {
            // Delete old photo if exists
            if (farmer.profilePhotoUrl) {
                const oldPhotoPath = `uploads${farmer.profilePhotoUrl}`;
                if (fs.existsSync(oldPhotoPath)) {
                    try {
                        fs.unlinkSync(oldPhotoPath);
                    } catch (err) {
                        console.warn('Failed to delete old profile photo:', err);
                    }
                }
            }
            updateData.profilePhotoUrl = `/uploads/${profilePhoto.filename}`;
        }

        // Update farmer
        await Farmer.update(updateData, { where: { id: farmerId } });

        // Fetch updated farmer
        const updatedFarmer = await Farmer.findByPk(farmerId);
        const farmerData = updatedFarmer.toJSON();
        delete farmerData.passwordHash;

        console.log(`Profile updated for farmer ${farmerId}`);

        res.status(200).json({ 
            success: true,
            message: 'Profile updated successfully',
            farmer: farmerData
        });

    } catch (error) {
        if (req.file) {
            try {
                fs.unlinkSync(req.file.path);
            } catch (err) {
                console.error('Failed to delete uploaded file:', err);
            }
        }
        console.error('Update profile error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to update profile',
            error: error.message 
        });
    }
};

// Get all notifications for farmer
const getNotifications = async (req, res) => {
    try {
        const farmerId = req.user.id;
        const { type, isRead } = req.query;

        const where = { farmerId };
        
        // Filter by type if provided
        if (type && ['Weather', 'Vaccination', 'Disease', 'General'].includes(type)) {
            where.type = type;
        }
        
        // Filter by read status if provided
        if (isRead !== undefined) {
            where.isRead = isRead === 'true';
        }

        const notifications = await Notification.findAll({
            where,
            order: [['createdAt', 'DESC']],
            limit: 100 // Limit to last 100 notifications
        });

        const unreadCount = await Notification.count({
            where: { farmerId, isRead: false }
        });

        res.json({
            success: true,
            notifications,
            unreadCount
        });
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch notifications' 
        });
    }
};

// Mark notification as read/unread
const updateNotificationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isRead } = req.body;
        const farmerId = req.user.id;

        const notification = await Notification.findOne({
            where: { id, farmerId }
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: 'Notification not found'
            });
        }

        await notification.update({ isRead });

        res.json({
            success: true,
            message: 'Notification status updated',
            notification
        });
    } catch (error) {
        console.error('Update notification status error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to update notification status' 
        });
    }
};

// Mark all notifications as read
const markAllAsRead = async (req, res) => {
    try {
        const farmerId = req.user.id;

        await Notification.update(
            { isRead: true },
            { where: { farmerId, isRead: false } }
        );

        res.json({
            success: true,
            message: 'All notifications marked as read'
        });
    } catch (error) {
        console.error('Mark all as read error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to mark all as read' 
        });
    }
};

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;
        const farmerId = req.user.id;

        // Validation - check required fields
        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({ 
                success: false,
                message: 'All fields are required' 
            });
        }

        // Check if new passwords match
        if (newPassword !== confirmPassword) {
            return res.status(400).json({ 
                success: false,
                message: 'New passwords do not match' 
            });
        }

        // Check minimum password length
        if (newPassword.length < 6) {
            return res.status(400).json({ 
                success: false,
                message: 'Password must be at least 6 characters' 
            });
        }

        // Check if new password is same as current password
        if (currentPassword === newPassword) {
            return res.status(400).json({ 
                success: false,
                message: 'New password must be different from current password' 
            });
        }

        // Find farmer
        const farmer = await Farmer.findByPk(farmerId);
        if (!farmer) {
            return res.status(404).json({ 
                success: false,
                message: 'Farmer not found' 
            });
        }

        // Verify current password
        const isPasswordValid = await comparePassword(currentPassword, farmer.passwordHash);
        if (!isPasswordValid) {
            return res.status(401).json({ 
                success: false,
                message: 'Current password is incorrect' 
            });
        }

        // Hash new password
        const newPasswordHash = await hashPassword(newPassword);

        // Update password
        await Farmer.update(
            { passwordHash: newPasswordHash },
            { where: { id: farmerId } }
        );

        console.log(`Password changed for farmer ${farmerId}`);

        return res.status(200).json({ 
            success: true,
            message: 'Password changed successfully' 
        });

    } catch (error) {
        console.error('Change password error:', error);
        return res.status(500).json({ 
            success: false,
            message: 'Failed to change password',
            error: error.message 
        });
    }
};

module.exports = { 
    getProfile, 
    registerDeviceToken, 
    updateVetInfo,
    updateProfile,
    getNotifications,
    updateNotificationStatus,
    markAllAsRead,
    changePassword
};
