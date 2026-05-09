import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Settings as SettingsIcon, Save, RefreshCcw, Shield, Mail, Phone, Bell, Globe, AlertTriangle, User as UserIcon, Lock, Camera } from 'lucide-react';
import API_BASE_URL from '../config';

export default function Settings({ onUserUpdate }) {
    const [settings, setSettings] = useState({
        systemName: '',
        contactEmail: '',
        contactPhone: '',
        emergencyHotline: '',
        allowUserRegistration: true,
        maintenanceMode: false,
        emailNotifications: true,
        smsNotifications: false,
    });
    const [adminProfile, setAdminProfile] = useState({
        name: '',
        email: '',
        phone: '',
        profilePhoto: '',
    });
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [loading, setLoading] = useState(true);
    const [savingSettings, setSavingSettings] = useState(false);
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchSettings();
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            setAdminProfile({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                profilePhoto: user.profilePhoto || '',
            });
        }
    }, []);

    const fetchSettings = async () => {
        try {
            const { data } = await axios.get(`${API_BASE_URL}/api/settings`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSettings(data.data);
        } catch (error) {
            console.error('Failed to fetch settings', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSettingsChange = (e) => {
        const { name, value, type, checked } = e.target;
        setSettings({
            ...settings,
            [name]: type === 'checkbox' ? checked : value,
        });
    };

    const handleProfileChange = (e) => {
        setAdminProfile({ ...adminProfile, [e.target.name]: e.target.value });
    };

    const handlePhotoChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('files', file);

        try {
            const { data } = await axios.post(`${API_BASE_URL}/api/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            const photoUrl = data.data[0].url;
            setAdminProfile(prev => ({ ...prev, profilePhoto: photoUrl }));
            alert('Photo uploaded! Click "Update Profile" to save changes.');
        } catch (error) {
            alert('Failed to upload photo');
        }
    };

    const handlePasswordChange = (e) => {
        setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    };

    const handleSaveSettings = async (e) => {
        e.preventDefault();
        setSavingSettings(true);
        try {
            await axios.put(`${API_BASE_URL}/api/settings`, settings, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('System settings updated successfully');
        } catch (error) {
            alert('Failed to update system settings');
        } finally {
            setSavingSettings(false);
        }
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setSavingProfile(true);
        try {
            const { data } = await axios.put(`${API_BASE_URL}/api/auth/profile`, adminProfile, {
                headers: { Authorization: `Bearer ${token}` }
            });
            localStorage.setItem('user', JSON.stringify(data.user));
            if (onUserUpdate) onUserUpdate(data.user);
            alert('Profile updated successfully');
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to update profile');
        } finally {
            setSavingProfile(false);
        }
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword.length < 6) {
            return alert('New password must be at least 6 characters long');
        }
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            return alert('New passwords do not match');
        }
        setSavingPassword(true);
        try {
            await axios.put(`${API_BASE_URL}/api/auth/updatepassword`, {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Password updated successfully');
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to update password');
        } finally {
            setSavingPassword(false);
        }
    };

    if (loading) return (
        <div className="flex h-full items-center justify-center">
            <div className="animate-pulse flex flex-col items-center">
                <SettingsIcon className="h-10 w-10 text-gray-400 mb-4" />
                <span className="text-gray-500 font-bold">Loading system settings...</span>
            </div>
        </div>
    );

    return (
        <div className="space-y-10 max-w-6xl">
            <div>
                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Settings & Preferences</h3>
                <p className="text-sm font-bold text-gray-400 mt-1">Manage system configurations and your administrator profile</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Left Column: Admin Profile & Security */}
                <div className="lg:col-span-1 space-y-10">
                    {/* Admin Profile */}
                    <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
                        <div className="flex items-center space-x-3 mb-8">
                            <div className="bg-red-50 p-2.5 rounded-2xl">
                                <UserIcon className="h-5 w-5 text-red-600" />
                            </div>
                            <h4 className="font-black text-gray-900 uppercase tracking-widest text-[11px]">Admin Profile</h4>
                        </div>

                        <div className="flex flex-col items-center mb-8">
                            <div className="relative group">
                                <div className="h-24 w-24 rounded-[32px] bg-gray-50 border-4 border-white shadow-xl overflow-hidden flex items-center justify-center text-3xl font-black text-gray-300">
                                    {adminProfile.profilePhoto ? (
                                        <img src={`${API_BASE_URL}${adminProfile.profilePhoto}`} alt="Admin" className="h-full w-full object-cover" />
                                    ) : (
                                        adminProfile.name?.[0]?.toUpperCase()
                                    )}
                                </div>
                                <input
                                    type="file"
                                    id="profilePhotoInput"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handlePhotoChange}
                                />
                                <button
                                    type="button"
                                    onClick={() => document.getElementById('profilePhotoInput').click()}
                                    className="absolute -bottom-2 -right-2 bg-red-600 text-white p-2 rounded-xl shadow-lg border-2 border-white hover:scale-110 transition-transform"
                                >
                                    <Camera className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleSaveProfile} className="space-y-5">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={adminProfile.name}
                                    onChange={handleProfileChange}
                                    className="w-full bg-gray-50 border border-transparent rounded-2xl px-4 py-3 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-red-500/10 focus:border-red-500 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={adminProfile.email}
                                    onChange={handleProfileChange}
                                    className="w-full bg-gray-50 border border-transparent rounded-2xl px-4 py-3 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-red-500/10 focus:border-red-500 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Phone Number</label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={adminProfile.phone}
                                    onChange={handleProfileChange}
                                    className="w-full bg-gray-50 border border-transparent rounded-2xl px-4 py-3 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-red-500/10 focus:border-red-500 transition-all"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={savingProfile}
                                className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-3.5 rounded-2xl text-[11px] uppercase tracking-widest shadow-lg shadow-red-200 transition-all active:scale-95 flex items-center justify-center"
                            >
                                {savingProfile ? <RefreshCcw className="h-4 w-4 animate-spin" /> : 'Update Profile'}
                            </button>
                        </form>
                    </div>

                    {/* Security / Password */}
                    <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
                        <div className="flex items-center space-x-3 mb-8">
                            <div className="bg-orange-50 p-2.5 rounded-2xl">
                                <Lock className="h-5 w-5 text-orange-600" />
                            </div>
                            <h4 className="font-black text-gray-900 uppercase tracking-widest text-[11px]">Security</h4>
                        </div>

                        <form onSubmit={handleUpdatePassword} className="space-y-5">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Current Password</label>
                                <input
                                    type="password"
                                    name="currentPassword"
                                    placeholder="••••••••"
                                    value={passwordData.currentPassword}
                                    onChange={handlePasswordChange}
                                    className="w-full bg-gray-50 border border-transparent rounded-2xl px-4 py-3 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">New Password</label>
                                <input
                                    type="password"
                                    name="newPassword"
                                    placeholder="••••••••"
                                    value={passwordData.newPassword}
                                    onChange={handlePasswordChange}
                                    className="w-full bg-gray-50 border border-transparent rounded-2xl px-4 py-3 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Confirm New Password</label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    placeholder="••••••••"
                                    value={passwordData.confirmPassword}
                                    onChange={handlePasswordChange}
                                    className="w-full bg-gray-50 border border-transparent rounded-2xl px-4 py-3 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 transition-all"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={savingPassword}
                                className="w-full bg-gray-900 hover:bg-black text-white font-black py-3.5 rounded-2xl text-[11px] uppercase tracking-widest shadow-lg transition-all active:scale-95 flex items-center justify-center"
                            >
                                {savingPassword ? <RefreshCcw className="h-4 w-4 animate-spin" /> : 'Change Password'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Right Column: System Configurations */}
                <div className="lg:col-span-2 space-y-10">
                    <form onSubmit={handleSaveSettings} className="space-y-10">
                        {/* System Identity & Preferences */}
                        <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm relative overflow-hidden group">
                            <div className="absolute right-0 top-0 p-8 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
                                <SettingsIcon className="h-32 w-32 rotate-12" />
                            </div>

                            <div className="flex items-center space-x-3 mb-10">
                                <div className="bg-blue-50 p-3 rounded-2xl">
                                    <Globe className="h-6 w-6 text-blue-600" />
                                </div>
                                <div>
                                    <h4 className="font-black text-gray-900 uppercase tracking-widest text-[11px]">System Preferences</h4>
                                    <p className="text-[10px] font-bold text-gray-400 mt-0.5">Global configuration for the accident system</p>
                                </div>
                            </div>

                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2.5 ml-1">System Brand Name</label>
                                        <input
                                            type="text"
                                            name="systemName"
                                            value={settings.systemName}
                                            onChange={handleSettingsChange}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-[24px] px-5 py-4 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2.5 ml-1">Official Support Email</label>
                                        <input
                                            type="email"
                                            name="contactEmail"
                                            value={settings.contactEmail}
                                            onChange={handleSettingsChange}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-[24px] px-5 py-4 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all"
                                        />
                                    </div>
                                </div>
                        </div>

                        {/* Notification Settings */}
                        <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm">
                            <div className="flex items-center space-x-3 mb-10">
                                <div className="bg-purple-50 p-3 rounded-2xl">
                                    <Bell className="h-6 w-6 text-purple-600" />
                                </div>
                                <div>
                                    <h4 className="font-black text-gray-900 uppercase tracking-widest text-[11px]">Notification Settings</h4>
                                    <p className="text-[10px] font-bold text-gray-400 mt-0.5">Configure how you receive system alerts</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-8">
                                <div className="flex items-center justify-between p-6 bg-gray-50 rounded-[32px] border border-gray-100">
                                    <div className="flex items-center space-x-4">
                                        <div className="bg-white p-2.5 rounded-2xl shadow-sm">
                                            <Mail className="h-5 w-5 text-blue-500" />
                                        </div>
                                        <div>
                                            <p className="text-[11px] font-black text-gray-900 uppercase">Email Alerts</p>
                                            <p className="text-[10px] font-bold text-gray-400">Receive reports via email</p>
                                        </div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            name="emailNotifications"
                                            checked={settings.emailNotifications}
                                            onChange={handleSettingsChange}
                                            className="sr-only peer"
                                        />
                                        <div className="w-12 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                    </label>
                                </div>

                                <div className="flex items-center justify-between p-6 bg-gray-50 rounded-[32px] border border-gray-100">
                                    <div className="flex items-center space-x-4">
                                        <div className="bg-white p-2.5 rounded-2xl shadow-sm">
                                            <Phone className="h-5 w-5 text-green-500" />
                                        </div>
                                        <div>
                                            <p className="text-[11px] font-black text-gray-900 uppercase">SMS Alerts</p>
                                            <p className="text-[10px] font-bold text-gray-400">Receive urgent SMS alerts</p>
                                        </div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            name="smsNotifications"
                                            checked={settings.smsNotifications}
                                            onChange={handleSettingsChange}
                                            className="sr-only peer"
                                        />
                                        <div className="w-12 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Control Center */}
                        <div className="bg-white p-6 lg:p-10 rounded-[32px] lg:rounded-[48px] border border-gray-100 shadow-sm">
                            <div className="flex items-center space-x-3 mb-10">
                                <div className="bg-gray-50 p-3 rounded-2xl">
                                    <Shield className="h-6 w-6 text-gray-900" />
                                </div>
                                <div>
                                    <h4 className="font-black text-gray-900 uppercase tracking-widest text-[11px]">System Control Center</h4>
                                    <p className="text-[10px] font-bold text-gray-400 mt-0.5">Critical system operations & security toggles</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-8">
                                <div className="flex items-center justify-between p-5 lg:p-7 bg-blue-50/50 rounded-[28px] lg:rounded-[32px] border border-blue-100">
                                    <div>
                                        <p className="text-sm font-black text-gray-900">User Registration</p>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight mt-1">Allow new mobile signups</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            name="allowUserRegistration"
                                            checked={settings.allowUserRegistration}
                                            onChange={handleSettingsChange}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                    </label>
                                </div>

                                <div className="flex items-center justify-between p-5 lg:p-7 bg-red-50/50 rounded-[28px] lg:rounded-[32px] border border-red-100">
                                    <div>
                                        <p className="text-sm font-black text-gray-900">Maintenance Mode</p>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight mt-1">Lock system for maintenance</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            name="maintenanceMode"
                                            checked={settings.maintenanceMode}
                                            onChange={handleSettingsChange}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4 mb-20">
                            <button
                                type="submit"
                                disabled={savingSettings}
                                className="bg-gray-900 hover:bg-black text-white px-10 py-5 rounded-3xl text-[11px] font-black tracking-[0.2em] uppercase flex items-center shadow-2xl shadow-gray-200 transition-all hover:-translate-y-1 active:scale-95 disabled:opacity-50 group"
                            >
                                {savingSettings ? (
                                    <RefreshCcw className="h-4 w-4 mr-3 animate-spin" />
                                ) : (
                                    <Save className="h-4 w-4 mr-3 group-hover:scale-110 transition-transform" />
                                )}
                                {savingSettings ? 'Synchronizing...' : 'Save All Configurations'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
