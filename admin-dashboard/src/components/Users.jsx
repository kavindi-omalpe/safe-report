import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Users as UsersIcon, Search, Mail, Phone, Shield } from 'lucide-react';
import { io } from 'socket.io-client';
import API_BASE_URL from '../config';

const socket = io(API_BASE_URL);

export default function Users({ searchTerm = '' }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchUsers();

        socket.on('new_user', (newUser) => {
            setUsers((prev) => [newUser, ...prev]);
        });

        return () => {
            socket.off('new_user');
        };
    }, []);

    const fetchUsers = async () => {
        try {
            const { data } = await axios.get(`${API_BASE_URL}/api/auth/users`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(data.data);
        } catch (error) {
            console.error('Failed to fetch users', error);
            const errorMsg = error.response?.data?.error || error.message || 'Server connection failed';
            alert(`Failed to load users: ${errorMsg}`);
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = users.filter(u => {
        const query = (searchQuery || searchTerm).toLowerCase();
        return u.name?.toLowerCase().includes(query) ||
               u.email?.toLowerCase().includes(query) ||
               u.phone?.includes(query);
    });

    if (loading) return (
        <div className="flex h-full items-center justify-center">
            <div className="animate-pulse flex flex-col items-center">
                <UsersIcon className="h-10 w-10 text-gray-400 mb-4" />
                <span className="text-gray-500 font-bold">Loading users...</span>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">User Management</h3>
                    <p className="text-sm font-bold text-gray-400 mt-1">View system users registered via mobile app</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-white border border-gray-200 rounded-xl py-2 pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 w-64 transition-all"
                    />
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="bg-[#FBFCFE] border-b border-gray-50">
                            <tr>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">User</th>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Contact</th>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Role</th>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Joined</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-8 py-12 text-center text-gray-400 font-medium">
                                        No users registered yet.
                                    </td>
                                </tr>
                            ) : filteredUsers.map((u) => (
                                <tr key={u._id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center space-x-3">
                                            <div className="h-10 w-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600 font-black">
                                                {u.name?.[0]?.toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="text-sm font-black text-gray-900">{u.name}</div>
                                                <div className="text-[11px] text-gray-400 font-bold mt-0.5">ID: {u._id.slice(-6)}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex flex-col space-y-1">
                                            <div className="flex items-center text-sm text-gray-600">
                                                <Mail className="h-3.5 w-3.5 mr-2 text-gray-400" />
                                                <span className="font-medium">{u.email}</span>
                                            </div>
                                            <div className="flex items-center text-sm text-gray-600">
                                                <Phone className="h-3.5 w-3.5 mr-2 text-gray-400" />
                                                <span className="font-medium">{u.phone || 'N/A'}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${u.role === 'Admin'
                                            ? 'bg-red-50 text-red-600 border border-red-100'
                                            : 'bg-blue-50 text-blue-600 border border-blue-100'
                                            }`}>
                                            {u.role === 'Admin' && <Shield className="h-3 w-3 mr-1" />}
                                            {u.role || 'User'}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="text-sm font-bold text-gray-900">
                                            {new Date(u.createdAt).toLocaleDateString()}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
