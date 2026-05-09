import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { History, Search, User, Activity, Globe, Clock, Shield, AlertCircle, Settings as SettingsIcon } from 'lucide-react';
import API_BASE_URL from '../config';

export default function Logs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            const { data } = await axios.get(`${API_BASE_URL}/api/logs`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setLogs(data.data || []);
        } catch (error) {
            console.error('Failed to fetch logs', error);
        } finally {
            setLoading(false);
        }
    };

    const getCategoryStyles = (category) => {
        switch (category) {
            case 'Auth': return { bg: 'bg-blue-50', text: 'text-blue-600', icon: Shield, label: 'Authentication' };
            case 'Reports': return { bg: 'bg-red-50', text: 'text-red-600', icon: AlertCircle, label: 'Reports' };
            case 'System': return { bg: 'bg-orange-50', text: 'text-orange-600', icon: SettingsIcon, label: 'System' };
            default: return { bg: 'bg-gray-50', text: 'text-gray-600', icon: Activity, label: 'Admin' };
        }
    };

    const filteredLogs = logs.filter(log => {
        const matchesSearch = log.action?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            log.details?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            log.user?.name?.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesFilter = filterCategory === 'All' || log.category === filterCategory;

        return matchesSearch && matchesFilter;
    });

    if (loading) return (
        <div className="flex h-full items-center justify-center">
            <div className="animate-pulse flex flex-col items-center">
                <History className="h-10 w-10 text-gray-400 mb-4" />
                <span className="text-gray-500 font-bold">Loading system logs...</span>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">System Logs</h3>
                    <p className="text-sm font-bold text-gray-400 mt-1">Monitor all administrative and user activities</p>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="flex bg-gray-100 p-1.5 rounded-2xl border border-gray-100">
                        {['All', 'Auth', 'Reports', 'System', 'Admin'].map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setFilterCategory(cat)}
                                className={`px-4 py-1.5 rounded-xl text-[10px] font-black transition-all ${filterCategory === cat
                                    ? 'bg-white text-gray-900 shadow-sm'
                                    : 'text-gray-400 hover:text-gray-600'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                    <div className="relative w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search logs..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-xl py-2 pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-red-500"
                        />
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="bg-[#FBFCFE] border-b border-gray-50">
                            <tr>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">User</th>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Category</th>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Action</th>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Details</th>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">IP Address</th>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredLogs.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-8 py-12 text-center text-gray-400 font-medium">
                                        No logs found matching your criteria.
                                    </td>
                                </tr>
                            ) : filteredLogs.map((log) => {
                                const styles = getCategoryStyles(log.category);
                                return (
                                    <tr key={log._id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center space-x-3">
                                                <div className="h-8 w-8 rounded-lg bg-gray-50 text-gray-400 border border-gray-100 flex items-center justify-center font-black text-xs group-hover:bg-white transition-colors">
                                                    {log.user?.name?.[0]?.toUpperCase() || 'U'}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-black text-gray-900">{log.user?.name || 'Unknown'}</div>
                                                    <div className="text-[10px] text-gray-400 font-bold uppercase">{log.user?.role || 'User'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center space-x-2">
                                                <div className={`${styles.bg} ${styles.text} p-1.5 rounded-lg border border-transparent`}>
                                                    <styles.icon className="h-3 w-3" />
                                                </div>
                                                <span className={`text-[10px] font-black ${styles.text} uppercase tracking-wider`}>
                                                    {styles.label}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className="text-sm font-black text-gray-900 tracking-tight">
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className="text-sm text-gray-600 font-medium">{log.details}</span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center text-xs text-gray-400 font-bold">
                                                <Globe className="h-3 w-3 mr-1.5 opacity-40" />
                                                {log.ipAddress}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-gray-900">
                                                    {new Date(log.createdAt).toLocaleDateString()}
                                                </span>
                                                <span className="text-[10px] text-gray-400 font-black flex items-center mt-0.5">
                                                    <Clock className="h-3 w-3 mr-1 opacity-40" />
                                                    {new Date(log.createdAt).toLocaleTimeString()}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
