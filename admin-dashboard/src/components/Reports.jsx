import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FileText, Search, MapPin, Calendar, Clock, ChevronDown } from 'lucide-react';
import { io } from 'socket.io-client';
import API_BASE_URL from '../config';

const socket = io(API_BASE_URL);

export default function Reports({ searchTerm = '' }) {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [updatingId, setUpdatingId] = useState(null);
    const [selectedMedia, setSelectedMedia] = useState(null);

    const token = localStorage.getItem('token');


    useEffect(() => {
        fetchReports();

        socket.on('new_complaint', (newComplaint) => {
            setReports((prev) => [newComplaint, ...prev]);
        });

        socket.on('status_update', (data) => {
            setReports((prev) =>
                prev.map((r) => r._id === data.id ? { ...r, status: data.status } : r)
            );
        });

        return () => {
            socket.off('new_complaint');
            socket.off('status_update');
        };
    }, []);

    const fetchReports = async () => {
        try {
            const { data } = await axios.get(`${API_BASE_URL}/api/complaints`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setReports(data.data || []);
        } catch (error) {
            console.error('Failed to fetch reports', error);
            alert('Failed to load reports');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (reportId, newStatus) => {
        setUpdatingId(reportId);
        try {
            await axios.put(`${API_BASE_URL}/api/complaints/${reportId}`,
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            // Optionally could use socket for this instead of refetching
            fetchReports();
        } catch (error) {
            console.error('Failed to update status', error);
            alert('Failed to update report status');
        } finally {
            setUpdatingId(null);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return 'bg-yellow-50 text-yellow-600 border-yellow-100';
            case 'Investigating': return 'bg-blue-50 text-blue-600 border-blue-100';
            case 'Resolved': return 'bg-green-50 text-green-600 border-green-100';
            case 'Emergency Dispatched': return 'bg-red-50 text-red-600 border-red-100';
            default: return 'bg-gray-50 text-gray-600 border-gray-100';
        }
    };

    const getStatusDisplayName = (status) => {
        switch (status) {
            case 'Pending': return 'Waiting';
            case 'Investigating': return 'In Progress';
            case 'Resolved': return 'Completed';
            case 'Emergency Dispatched': return 'Help Sent';
            default: return status;
        }
    };

    const filteredReports = reports.filter(r => {
        const query = (searchQuery || searchTerm).toLowerCase();
        return r.description?.toLowerCase().includes(query) ||
               r.title?.toLowerCase().includes(query) ||
               r.location?.address?.toLowerCase().includes(query) ||
               r.user?.name?.toLowerCase().includes(query);
    });

    if (loading) return (
        <div className="flex h-full items-center justify-center">
            <div className="animate-pulse flex flex-col items-center">
                <FileText className="h-10 w-10 text-gray-400 mb-4" />
                <span className="text-gray-500 font-bold">Loading reports...</span>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">Accident Reports</h3>
                    <p className="text-sm font-bold text-gray-400 mt-1">Review and manage submitted accident cases</p>
                </div>
                <div className="relative w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by description, location..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl py-2 pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                    />
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="bg-[#FBFCFE] border-b border-gray-50">
                            <tr>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest ">Reporter</th>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest ">Incident Details</th>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest ">Location & Time</th>
                                <th className="px-8 py-5 text-center text-[11px] font-black text-gray-400 uppercase tracking-widest ">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredReports.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-8 py-12 text-center text-gray-400 font-medium">
                                        No reports found matching your criteria.
                                    </td>
                                </tr>
                            ) : filteredReports.map((report) => (
                                <tr key={report._id} className="hover:bg-gray-50/50 transition-colors">
                                    {/* Reporter */}
                                    <td className="px-8 py-5">
                                        <div className="flex items-center space-x-3">
                                            <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-black">
                                                {report.user?.name?.[0]?.toUpperCase() || '?'}
                                            </div>
                                            <div>
                                                <div className="text-sm font-black text-gray-900">{report.user?.name || 'Unknown User'}</div>
                                                <div className="text-[11px] text-gray-400 font-bold mt-0.5">{report.user?.phone || 'No phone'}</div>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Incident Details */}
                                    <td className="px-8 py-5 text-sm font-black text-gray-900 ">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-gray-900 mb-1">{report.title}</span>
                                            <span className="text-[12px] text-gray-500 font-medium line-clamp-2" title={report.description}>
                                                {report.description}
                                            </span>
                                        </div>
                                    </td>

                                    {/* Location & Time */}
                                    <td className="px-8 py-5">
                                        <div className="flex flex-col space-y-2">
                                            <div className="flex items-start text-[12px] text-gray-600">
                                                <MapPin className="h-3.5 w-3.5 mr-2 text-gray-400 mt-0.5 shrink-0" />
                                                <span className="font-medium line-clamp-2" title={report.location?.address}>
                                                    {report.location?.address || 'Location Unknown'}
                                                </span>
                                            </div>
                                            <div className="flex items-center text-[12px] text-gray-600">
                                                <Calendar className="h-3.5 w-3.5 mr-2 text-gray-400" />
                                                <span className="font-medium mr-3">{report.incidentDate}</span>
                                                <Clock className="h-3.5 w-3.5 mr-1 text-gray-400" />
                                                <span className="font-medium">{report.incidentTime}</span>
                                            </div>
                                            {/* Media Previews */}
                                            {report.media && report.media.length > 0 && (
                                                <div className="flex mt-2 space-x-2">
                                                    {report.media.map((item, index) => (
                                                        <div key={index} className="relative h-12 w-12 cursor-pointer overflow-hidden rounded-xl border-2 border-white shadow-sm hover:scale-110 transition-transform" onClick={() => setSelectedMedia(`${API_BASE_URL}${item.url}`)}>
                                                            {item.type === 'image' ? (
                                                                <img src={`${API_BASE_URL}${item.url}`} alt="report media" className="h-full w-full object-cover" />
                                                            ) : (
                                                                <div className="h-full w-full bg-gray-900 flex items-center justify-center">
                                                                    <div className="h-4 w-4 rounded-full border-2 border-white animate-pulse" />
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            {/* Voice Message */}
                                            {report.voiceMessage && (
                                                <div className="flex items-center space-x-2 bg-gray-50 p-2 rounded-xl border border-gray-100 w-fit mt-1">
                                                    <audio controls src={`${API_BASE_URL}${report.voiceMessage}`} className="h-6 w-40" />
                                                </div>
                                            )}
                                        </div>
                                    </td>

                                    {/* Status Controls */}
                                    <td className="px-8 py-5 text-center">
                                        <div className="relative inline-block text-left group">
                                            <button
                                                disabled={updatingId === report._id}
                                                className={`inline-flex items-center justify-between w-36 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest border transition-all ${getStatusColor(report.status)} ${updatingId === report._id ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-80'}`}
                                            >
                                                <span>{updatingId === report._id ? 'Updating...' : getStatusDisplayName(report.status)}</span>
                                                <ChevronDown className="h-3.5 w-3.5 ml-2" />
                                            </button>

                                            {/* Dropdown Menu (Hover Trigger for simplicity/speed) */}
                                            <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-100 rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 overflow-hidden">
                                                <div className="py-1">
                                                    {['Pending', 'Investigating', 'Resolved', 'Emergency Dispatched'].map((statusOption) => (
                                                        <button
                                                            key={statusOption}
                                                            onClick={() => handleStatusUpdate(report._id, statusOption)}
                                                            disabled={report.status === statusOption || updatingId === report._id}
                                                            className={`block w-full text-left px-4 py-2 text-[11px] font-black uppercase tracking-widest transition-colors ${report.status === statusOption ? 'bg-gray-50 text-gray-300 cursor-default' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                                                }`}
                                                        >
                                                            {getStatusDisplayName(statusOption)}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Media Modal */}
            {selectedMedia && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-6" onClick={() => setSelectedMedia(null)}>
                    <div className="relative max-w-5xl max-h-[90vh] w-full flex flex-col items-center justify-center animate-in zoom-in duration-300" onClick={e => e.stopPropagation()}>
                        <button
                            onClick={() => setSelectedMedia(null)}
                            className="absolute -top-12 right-0 text-white hover:text-red-500 transition-colors p-2"
                        >
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>

                        <div className="bg-gray-900 rounded-[40px] overflow-hidden shadow-2xl border border-white/10 w-full h-full flex items-center justify-center">
                            {selectedMedia.match(/\.(mp4|mov|webm)$/i) || selectedMedia.includes('video') ? (
                                <video src={selectedMedia} controls className="max-h-[80vh] w-full shadow-2xl" autoPlay />
                            ) : (
                                <img src={selectedMedia} alt="Enlarged report media" className="max-h-[80vh] max-w-full object-contain" />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

