import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import {
    LogOut, Activity, AlertCircle, CheckCircle, MapPin,
    Users, FileText, Settings, Bell, Search, TrendingUp,
    Clock, Plus, Filter, Download, MoreVertical, LayoutDashboard,
    History, ShieldCheck, ChevronRight, Menu, X
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import UsersComponent from '../components/Users';
import ReportsComponent from '../components/Reports';
import SettingsComponent from '../components/Settings';
import API_BASE_URL from '../config';

const socket = io(API_BASE_URL);



export default function Dashboard() {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [hasNewNotification, setHasNewNotification] = useState(false);
    const [selectedMedia, setSelectedMedia] = useState(null);
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [globalSearch, setGlobalSearch] = useState('');
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchComplaints();

        socket.on('new_complaint', (newComplaint) => {
            setComplaints((prev) => [newComplaint, ...prev]);
            setHasNewNotification(true);
        });

        socket.on('status_update', (data) => {
            setComplaints((prev) =>
                prev.map((c) => c._id === data.id ? { ...c, status: data.status } : c)
            );
        });

        socket.on('location_updated', (data) => {
            // Update coordinates in the complaints state
            setComplaints((prev) =>
                prev.map((c) => {
                    if (c._id === data.incidentId) {
                        return {
                            ...c,
                            location: {
                                ...c.location,
                                coordinates: [data.coords.longitude, data.coords.latitude]
                            }
                        };
                    }
                    return c;
                })
            );
        });

        return () => {
            socket.off('new_complaint');
            socket.off('status_update');
            socket.off('location_updated');
        };
    }, []);

    const fetchComplaints = async () => {
        try {
            const { data } = await axios.get(`${API_BASE_URL}/api/complaints`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComplaints(data.data);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch complaints');
            if (error.response?.status === 401) handleLogout();
        }
    };

    const updateStatus = async (id, newStatus) => {
        try {
            await axios.put(`${API_BASE_URL}/api/complaints/${id}`, { status: newStatus }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComplaints(complaints.map(c => c._id === id ? { ...c, status: newStatus } : c));
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const deleteComplaint = async (id) => {
        try {
            if (!window.confirm("Delete this report forever?")) return;
            await axios.delete(`${API_BASE_URL}/api/complaints/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComplaints(complaints.filter(c => c._id !== id));
        } catch (err) {
            alert('Failed to delete complaint');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    const handleUserUpdate = (updatedUser) => {
        setUser(updatedUser);
    };

    // Calculate real weekly chart data from complaints
    const getWeeklyChartData = () => {
        const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
        const today = new Date();
        const result = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            const dayName = days[d.getDay()];
            const count = complaints.filter(c => {
                const cd = new Date(c.createdAt);
                return cd.toDateString() === d.toDateString();
            }).length;
            result.push({ name: dayName, value: count });
        }
        return result;
    };

    // Calculate real avg response time from Resolved complaints
    const getAvgResponseTime = () => {
        const resolved = complaints.filter(c => c.status === 'Resolved' && c.createdAt && c.updatedAt);
        if (resolved.length === 0) return 'N/A';
        const totalMs = resolved.reduce((sum, c) => {
            return sum + (new Date(c.updatedAt) - new Date(c.createdAt));
        }, 0);
        const avgMs = totalMs / resolved.length;
        const avgMin = Math.round(avgMs / 60000);
        if (avgMin < 60) return `${avgMin}m`;
        const hrs = Math.floor(avgMin / 60);
        const mins = avgMin % 60;
        return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
    };

    const handleExportData = () => {
        if (complaints.length === 0) {
            return alert('No data available to export');
        }

        // CSV Headers
        const headers = ['Case ID', 'Location', 'Address', 'Reporter', 'Phone', 'Timestamp', 'Status'];

        // CSV Rows
        const rows = complaints.map(c => [
            `ACC-${c._id.slice(-4).toUpperCase()}`,
            `"${c.location?.coordinates?.join(', ') || ''}"`,
            `"${c.location?.address?.replace(/"/g, '""') || ''}"`,
            `"${c.user?.name || ''}"`,
            `"${c.user?.phone || ''}"`,
            new Date(c.createdAt).toLocaleString(),
            c.status
        ]);

        // Combine headers and rows
        const csvContent = [
            headers.join(','),
            ...rows.map(r => r.join(','))
        ].join('\n');

        // Create download link
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `accident_reports_export_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const getStatusStyles = (status) => {
        switch (status) {
            case 'Pending': return 'bg-orange-50 text-orange-600 border-orange-100';
            case 'In Review': return 'bg-blue-50 text-blue-600 border-blue-100';
            case 'Investigating': return 'bg-blue-50 text-blue-600 border-blue-100';
            case 'Emergency Dispatched': return 'bg-red-50 text-red-600 border-red-100';
            case 'Resolved': return 'bg-green-50 text-green-600 border-green-100';
            default: return 'bg-gray-50 text-gray-600 border-gray-100';
        }
    };

    const getStatusDisplayName = (status) => {
        switch (status) {
            case 'Pending': return 'Waiting';
            case 'Investigating': 
            case 'In Review': return 'In Progress';
            case 'Resolved': return 'Completed';
            case 'Emergency Dispatched': return 'Help Sent';
            default: return status;
        }
    };

    if (loading) return (
        <div className="flex h-screen items-center justify-center bg-gray-50">
            <div className="animate-pulse flex flex-col items-center">
                <ShieldCheck className="h-12 w-12 text-blue-600 animate-bounce mb-4" />
                <span className="text-xl font-bold text-gray-600 italic">Safe Report Loading...</span>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#F8F9FB] flex">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`${
                sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } lg:translate-x-0 fixed lg:sticky top-0 left-0 w-64 bg-white border-r border-gray-100 flex flex-col h-screen z-40 transition-transform duration-300 ease-in-out`}>
                <div className="p-8 pb-4 flex items-center space-x-3">
                    <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-200">
                        <ShieldCheck className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-black text-gray-900 leading-none tracking-tight">Safe Report</h1>
                        <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">Accident System</p>
                    </div>
                </div>

                <nav className="flex-1 px-4 py-8 space-y-2">
                    {[
                        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                        { id: 'users', label: 'Users', icon: Users },
                        { id: 'reports', label: 'Reports', icon: FileText },
                        { id: 'settings', label: 'Settings', icon: Settings },
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                            className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all group ${activeTab === item.id
                                ? 'bg-red-50 text-red-600 shadow-sm'
                                : 'text-gray-400 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                        >
                            <div className="flex items-center space-x-3">
                                <item.icon className={`h-5 w-5 ${activeTab === item.id ? 'text-red-600' : 'group-hover:text-gray-900'}`} />
                                <span className="font-bold text-sm">{item.label}</span>
                            </div>
                            {activeTab === item.id && <div className="w-1.5 h-1.5 bg-red-600 rounded-full" />}
                        </button>
                    ))}
                </nav>

                <div className="p-4 mt-auto">
                    <div className="bg-gray-50 rounded-3xl p-4 flex items-center space-x-3 border border-gray-100 transition-hover hover:border-red-100 group">
                        <div className="bg-white h-10 w-10 rounded-2xl flex items-center justify-center text-red-600 font-black shadow-sm group-hover:bg-red-50">
                            {user?.name?.[0].toUpperCase()}
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-sm font-black text-gray-900 truncate">{user?.name}</p>
                            <p className="text-[10px] text-gray-400 font-bold truncate uppercase tracking-tighter">
                                {user?.role === 'Admin' ? 'System Administrator' : `${user?.role} Department Admin`}
                            </p>
                        </div>
                        <button onClick={handleLogout} className="text-gray-300 hover:text-red-600 transition-colors p-1">
                            <LogOut className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden min-w-0">
                {/* Header */}
                <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-4 lg:px-10 shrink-0 sticky top-0 z-10">
                    <div className="flex items-center space-x-3">
                        {/* Hamburger - mobile only */}
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 rounded-xl bg-gray-50 text-gray-500 hover:bg-gray-100 transition-colors"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <h2 className="text-base lg:text-xl font-black text-gray-900 tracking-tight">
                            {user?.role === 'Admin' ? 'Accident System Admin' : `${user?.role} Portal`}
                        </h2>
                    </div>

                    <div className="hidden lg:flex items-center space-x-8 flex-1 max-w-3xl px-12">
                        <div className="relative w-full group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-red-500 transition-colors" />
                            <input
                                type="text"
                                value={globalSearch}
                                onChange={(e) => setGlobalSearch(e.target.value)}
                                placeholder="Search reports, users, or locations..."
                                className="w-full bg-[#F3F6F9] border-none rounded-2xl py-3 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-red-500/10 placeholder:text-gray-400 placeholder:font-bold"
                            />
                        </div>
                    </div>

                    <div className="flex items-center space-x-3 lg:space-x-5">
                        <button
                            onClick={() => {
                                setHasNewNotification(false);
                                setActiveTab('reports');
                                setSidebarOpen(false);
                            }}
                            className="relative p-3 bg-gray-50 rounded-2xl text-gray-400 hover:text-gray-900 transition-all active:scale-90 border border-transparent hover:border-gray-200"
                        >
                            <Bell className="h-5 w-5" />
                            {hasNewNotification && (
                                <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-red-600 rounded-full border-2 border-white animate-pulse"></span>
                            )}
                        </button>
                    </div>
                </header>

                {/* Content Container */}
                <div className="flex-1 overflow-y-auto p-4 lg:p-10 space-y-6 lg:space-y-10 custom-scrollbar">
                    {activeTab === 'dashboard' && (
                        <>
                            {/* Top Section */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight">Overview</h3>
                                    <p className="text-xs lg:text-sm font-bold text-gray-400 mt-1">Manage and monitor accident reports in real-time</p>
                                </div>
                                <div className="hidden lg:flex items-center space-x-3">
                                    {[
                                        { label: 'Manage Users', icon: Users, onClick: () => setActiveTab('users') },
                                        { label: 'Export Data', icon: Download, onClick: handleExportData },
                                    ].map((btn) => (
                                        <button key={btn.label} onClick={btn.onClick} className="bg-white border border-gray-100 px-5 py-2.5 rounded-2xl text-[11px] font-black text-gray-500 uppercase tracking-wider flex items-center hover:bg-gray-50 transition-colors shadow-sm">
                                            <btn.icon className="h-4 w-4 mr-2" /> {btn.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Stats Cards Grid */}
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-8">
                                {/* Total Reports */}
                                <div className="bg-white p-5 lg:p-8 rounded-[28px] lg:rounded-[40px] shadow-sm border border-gray-100 flex flex-col justify-between group hover:border-red-100 transition-all duration-300">
                                    <div className="flex justify-between items-start">
                                        <div className="bg-gray-50 p-2 lg:p-3 rounded-xl lg:rounded-2xl group-hover:bg-red-50 transition-colors">
                                            <FileText className="h-5 w-5 text-gray-400 group-hover:text-red-500" />
                                        </div>
                                        <span className="text-[10px] font-black text-green-500 bg-green-50 px-2 py-1 rounded-xl">+5.2%</span>
                                    </div>
                                    <div className="mt-4 lg:mt-8">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Reports</p>
                                        <h4 className="text-3xl lg:text-4xl font-black text-gray-900 tracking-tighter">{complaints.length.toLocaleString()}</h4>
                                        <p className="text-[10px] text-gray-300 mt-1 font-bold uppercase tracking-tighter">vs. last 30 days</p>
                                    </div>
                                </div>

                                {/* Active Emergencies (RED) */}
                                <div className="bg-red-600 p-5 lg:p-8 rounded-[28px] lg:rounded-[40px] shadow-2xl shadow-red-200 flex flex-col justify-between text-white relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
                                    <div className="absolute -right-6 -top-6 bg-white/10 w-32 h-32 rounded-full blur-3xl group-hover:bg-white/20 transition-colors" />
                                    <div className="flex justify-between items-start relative z-10">
                                        <div className="bg-white/20 p-2 lg:p-3 rounded-xl lg:rounded-2xl border border-white/20">
                                            <Activity className="h-5 w-5 text-white animate-pulse" />
                                        </div>
                                        <span className="text-[10px] font-black bg-white/20 px-2 py-1 rounded-xl border border-white/20 tracking-widest italic">LIVE</span>
                                    </div>
                                    <div className="mt-4 lg:mt-8 relative z-10">
                                        <p className="text-[10px] font-black opacity-80 uppercase tracking-widest mb-1">Active</p>
                                        <h4 className="text-4xl lg:text-5xl font-black tracking-tighter">{complaints.filter(c => c.status === 'Emergency Dispatched').length}</h4>
                                        <p className="text-[10px] opacity-80 mt-1 font-bold uppercase tracking-tight">Immediate attention</p>
                                    </div>
                                </div>

                                {/* Resolved Cases */}
                                <div className="bg-white p-5 lg:p-8 rounded-[28px] lg:rounded-[40px] shadow-sm border border-gray-100 flex flex-col justify-between group hover:border-green-100 transition-all duration-300">
                                    <div className="flex justify-between items-start">
                                        <div className="bg-gray-50 p-2 lg:p-3 rounded-xl lg:rounded-2xl group-hover:bg-green-50">
                                            <CheckCircle className="h-5 w-5 text-gray-400 group-hover:text-green-500 transition-colors" />
                                        </div>
                                        <span className="text-[10px] font-black text-green-500 bg-green-50 px-2 py-1 rounded-xl">+8.1%</span>
                                    </div>
                                    <div className="mt-4 lg:mt-8">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Resolved</p>
                                        <h4 className="text-3xl lg:text-4xl font-black text-gray-900 tracking-tighter">{complaints.filter(c => c.status === 'Resolved').length.toLocaleString()}</h4>
                                        <p className="text-[10px] text-gray-300 mt-1 font-bold uppercase tracking-tighter">89% completion rate</p>
                                    </div>
                                </div>

                                {/* Avg Response Time */}
                                <div className="bg-white p-5 lg:p-8 rounded-[28px] lg:rounded-[40px] shadow-sm border border-gray-100 flex flex-col justify-between group hover:border-blue-100 transition-all duration-300">
                                    <div className="flex justify-between items-start">
                                        <div className="bg-gray-50 p-2 lg:p-3 rounded-xl lg:rounded-2xl group-hover:bg-blue-50">
                                            <Clock className="h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors" />
                                        </div>
                                        <span className="text-[10px] font-black text-orange-500 bg-orange-50 px-2 py-1 rounded-xl">-1.2%</span>
                                    </div>
                                    <div className="mt-4 lg:mt-8">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Avg Response</p>
                                        <h4 className="text-3xl lg:text-4xl font-black text-gray-900 tracking-tighter">{getAvgResponseTime()}</h4>
                                        <p className="text-[10px] text-gray-300 mt-1 font-bold uppercase tracking-tighter">System efficiency</p>
                                    </div>
                                </div>
                            </div>

                            {/* Weekly Trends Chart Section */}
                            <div className="bg-white p-6 lg:p-10 rounded-[32px] lg:rounded-[48px] border border-gray-100 shadow-sm relative group overflow-hidden">
                                <div className="flex items-center justify-between mb-6 lg:mb-10 relative z-10">
                                    <div>
                                        <h5 className="text-lg lg:text-2xl font-black text-gray-900 tracking-tight">Weekly Accident Trends</h5>
                                        <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">Report volume over the last 7 days</p>
                                    </div>
                                    <div className="bg-gray-50 flex p-1.5 rounded-2xl border border-gray-100">
                                        <button className="px-3 lg:px-6 py-2 bg-white shadow-xl shadow-gray-200/50 rounded-xl text-xs font-black text-gray-900 tracking-tight transition-all">This Week</button>
                                        <button className="px-3 lg:px-6 py-2 text-xs font-black text-gray-400 hover:text-gray-900 transition-colors">Last Week</button>
                                    </div>
                                </div>

                                <div className="h-48 lg:h-80 w-full mt-4">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={getWeeklyChartData()}>
                                            <defs>
                                                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#DC2626" stopOpacity={0.2} />
                                                    <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#F1F3F5" />
                                            <XAxis
                                                dataKey="name"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fontSize: 11, fontWeight: 900, fill: '#ADB5BD' }}
                                                dy={20}
                                            />
                                            <YAxis hide />
                                            <Tooltip
                                                cursor={{ stroke: '#DC2626', strokeWidth: 2, strokeDasharray: '5 5' }}
                                                contentStyle={{
                                                    borderRadius: '24px',
                                                    border: 'none',
                                                    boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)',
                                                    padding: '16px'
                                                }}
                                                itemStyle={{ fontSize: '14px', fontWeight: 900, color: '#DC2626' }}
                                                labelStyle={{ fontSize: '11px', fontWeight: 900, color: '#ADB5BD', marginBottom: '4px', textTransform: 'uppercase' }}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="value"
                                                stroke="#DC2626"
                                                strokeWidth={6}
                                                fillOpacity={1}
                                                fill="url(#colorValue)"
                                                dot={{ stroke: '#DC2626', strokeWidth: 4, r: 6, fill: '#fff' }}
                                                activeDot={{ r: 9, stroke: '#DC2626', strokeWidth: 5, fill: '#fff', shadow: '0 0 15px rgba(220, 38, 38, 0.4)' }}
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Live Emergency Feed Feed Table Section */}
                            <div className="bg-white rounded-[48px] border border-gray-100 shadow-sm overflow-hidden flex flex-col mb-10">
                                <div className="p-10 pb-6 flex items-center justify-between border-b border-gray-50 shrink-0">
                                    <div>
                                        <h5 className="text-2xl font-black text-gray-900 tracking-tight">Live Emergency Feed</h5>
                                        <p className="text-xs font-bold text-gray-400 mt-1 uppercase tracking-widest italic">Monitoring all reported incidents</p>
                                    </div>
                                    <button className="text-red-500 text-sm font-black uppercase tracking-widest hover:text-red-600 flex items-center group">
                                        View All Reports <ChevronRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="min-w-full">
                                        <thead className="bg-[#FBFCFE]">
                                            <tr>
                                                {['CASE ID', 'LOCATION', 'REPORTER', 'TIMESTAMP', 'STATUS', 'ACTION'].map((header) => (
                                                    <th key={header} className="px-10 py-6 text-left text-[11px] font-black text-gray-400 uppercase tracking-[0.15em]">{header}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {complaints.filter(c => 
                                                c.title?.toLowerCase().includes(globalSearch.toLowerCase()) ||
                                                c.description?.toLowerCase().includes(globalSearch.toLowerCase()) ||
                                                c.location?.address?.toLowerCase().includes(globalSearch.toLowerCase()) ||
                                                c.user?.name?.toLowerCase().includes(globalSearch.toLowerCase()) ||
                                                c._id?.toLowerCase().includes(globalSearch.toLowerCase())
                                            ).length > 0 ? complaints.filter(c => 
                                                c.title?.toLowerCase().includes(globalSearch.toLowerCase()) ||
                                                c.description?.toLowerCase().includes(globalSearch.toLowerCase()) ||
                                                c.location?.address?.toLowerCase().includes(globalSearch.toLowerCase()) ||
                                                c.user?.name?.toLowerCase().includes(globalSearch.toLowerCase()) ||
                                                c._id?.toLowerCase().includes(globalSearch.toLowerCase())
                                            ).map((c) => (
                                                <tr key={c._id} className="hover:bg-gray-50/50 transition-all group">
                                                    <td className="px-10 py-8 whitespace-nowrap text-sm font-black text-gray-900 tracking-tight">
                                                        #ACC-{c._id.slice(-4).toUpperCase()}
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <div className="flex flex-col space-y-3">
                                                            <div className="flex items-center space-x-3 text-sm text-gray-900 font-bold max-w-[300px]">
                                                                <div className="p-2 bg-red-50 rounded-xl group-hover:bg-white transition-colors">
                                                                    <MapPin className="h-4 w-4 text-red-600 flex-shrink-0" />
                                                                </div>
                                                                <span className="truncate">{c.location?.address || "Location unavailable"}</span>
                                                            </div>
                                                            {/* Media Previews */}
                                                            {c.media && c.media.length > 0 && (
                                                                <div className="flex space-x-2">
                                                                    {c.media.map((item, index) => (
                                                                        <div
                                                                            key={index}
                                                                            className="relative h-12 w-12 cursor-pointer overflow-hidden rounded-xl border-2 border-white shadow-sm hover:scale-110 transition-transform"
                                                                            onClick={() => setSelectedMedia(`${API_BASE_URL}${item.url}`)}
                                                                        >
                                                                            {item.type === 'image' ? (
                                                                                <img src={`${API_BASE_URL}${item.url}`} alt="media" className="h-full w-full object-cover" />
                                                                            ) : (
                                                                                <div className="h-full w-full bg-gray-900 flex items-center justify-center">
                                                                                    <Activity className="h-4 w-4 text-white" />
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                            {/* Voice Message */}
                                                            {c.voiceMessage && (
                                                                <div className="flex items-center space-x-2 bg-gray-50 p-2 rounded-xl border border-gray-100 w-fit">
                                                                    <div className="bg-white p-1.5 rounded-lg shadow-sm">
                                                                        <Bell className="h-3 w-3 text-blue-600" />
                                                                    </div>
                                                                    <audio controls src={`${API_BASE_URL}${c.voiceMessage}`} className="h-6 w-40" />
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8 whitespace-nowrap">
                                                        <div className="text-sm font-black text-gray-900">{c.user?.name}</div>
                                                        <div className="text-[10px] text-gray-400 font-black tracking-widest mt-1 opacity-60 uppercase">{c.user?.phone}</div>
                                                    </td>
                                                    <td className="px-10 py-8 whitespace-nowrap">
                                                        <div className="text-[11px] font-black text-gray-900 tracking-tight">
                                                            {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </div>
                                                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter mt-0.5">
                                                            {new Date(c.createdAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })}
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8 whitespace-nowrap">
                                                        <span className={`px-4 py-1.5 inline-flex text-[10px] font-black rounded-xl border-2 uppercase tracking-widest shadow-sm ${getStatusStyles(c.status)}`}>
                                                            {getStatusDisplayName(c.status)}
                                                        </span>
                                                    </td>
                                                    <td className="px-10 py-8 whitespace-nowrap text-right">
                                                        <div className="flex items-center space-x-3">
                                                            <select
                                                                value={c.status}
                                                                onChange={(e) => updateStatus(c._id, e.target.value)}
                                                                className="text-[10px] font-black border-2 border-gray-100 rounded-xl bg-white focus:ring-0 focus:border-red-500 transition-colors uppercase tracking-widest"
                                                            >
                                                                <option value="Pending">{getStatusDisplayName("Pending")}</option>
                                                                <option value="In Review">{getStatusDisplayName("In Review")}</option>
                                                                <option value="Emergency Dispatched">{getStatusDisplayName("Emergency Dispatched")}</option>
                                                                <option value="Resolved">{getStatusDisplayName("Resolved")}</option>
                                                            </select>
                                                            <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <button
                                                                    onClick={() => deleteComplaint(c._id)}
                                                                    className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                                                                >
                                                                    <MoreVertical className="h-5 w-5" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                    <td colSpan="6" className="px-10 py-20 text-center">
                                                        <div className="flex flex-col items-center">
                                                            <div className="bg-gray-50 p-6 rounded-full mb-4">
                                                                <History className="h-10 w-10 text-gray-300" />
                                                            </div>
                                                            <p className="text-gray-400 font-bold text-sm uppercase tracking-widest">No reports found at the moment</p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}

                    {activeTab === 'users' && <UsersComponent searchTerm={globalSearch} />}
                    {activeTab === 'reports' && <ReportsComponent searchTerm={globalSearch} />}
                    {activeTab === 'settings' && <SettingsComponent onUserUpdate={handleUserUpdate} />}
                </div>
            </main>

            {/* Media Modal */}
            {selectedMedia && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl p-6" onClick={() => setSelectedMedia(null)}>
                    <div className="relative max-w-5xl max-h-[90vh] w-full flex flex-col items-center justify-center animate-in zoom-in duration-300" onClick={e => e.stopPropagation()}>
                        <button
                            onClick={() => setSelectedMedia(null)}
                            className="absolute -top-12 right-0 text-white hover:text-red-500 transition-colors p-2"
                        >
                            <LogOut className="h-8 w-8 rotate-90" />
                        </button>

                        <div className="bg-gray-900 rounded-[40px] overflow-hidden shadow-2xl border border-white/10 w-full h-full flex items-center justify-center">
                            {selectedMedia.match(/\.(mp4|mov|webm)$/i) || selectedMedia.includes('video') ? (
                                <video src={selectedMedia} controls className="max-h-[80vh] w-full" autoPlay />
                            ) : (
                                <img src={selectedMedia} alt="Enlarged media" className="max-h-[80vh] max-w-full object-contain" />
                            )}
                        </div>
                    </div>
                </div>
            )}

            <style dangerouslySetInnerHTML={{
                __html: `
                .custom-scrollbar::-webkit-scrollbar {
                    width: 8px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f1f1f1;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #e2e8f0;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #cbd5e1;
                }
            `}} />
        </div>
    );
}
