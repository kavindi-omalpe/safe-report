import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Image, Platform } from 'react-native';
import axios from 'axios';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { io } from 'socket.io-client';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../services/LanguageContext';
import { API_URL, BASE_URL } from '../config';

const SOCKET_URL = BASE_URL;

export default function DashboardScreen({ navigation }) {
    const { t } = useLanguage();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    useEffect(() => {
        loadData();

        const socket = io(SOCKET_URL);
        socket.on('status_update', (data) => {
            if (!data || !data.id) return;
            setComplaints((prev) =>
                (prev || []).map(c => c._id === data.id ? { ...c, status: data.status } : c)
            );
        });

        return () => socket.disconnect();
    }, []);

    const loadData = async () => {
        try {
            const token = await AsyncStorage.getItem('userToken');
            const u = await AsyncStorage.getItem('userData');
            setUser(JSON.parse(u));

            const { data } = await axios.get(`${API_URL}/complaints`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComplaints(data.data);
        } catch (err) {
            console.log('Error fetching complaints', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusInfo = (status) => {
        const s = status || 'Pending';
        switch (s) {
            case 'Pending': return { bg: '#FFF7ED', text: '#EA580C', label: t('pending').toUpperCase(), progress: 0.3, progressColor: '#F97316', icon: 'alert-circle' };
            case 'Investigating': return { bg: '#EFF6FF', text: '#2563EB', label: t('under_review').toUpperCase(), progress: 0.6, progressColor: '#3B82F6', icon: 'car' };
            case 'Under Review': return { bg: '#EFF6FF', text: '#2563EB', label: t('under_review').toUpperCase(), progress: 0.6, progressColor: '#3B82F6', icon: 'car' };
            case 'Resolved': return { bg: '#ECFDF5', text: '#059669', label: t('resolved_status').toUpperCase(), progress: 1.0, progressColor: '#10B981', icon: 'checkmark-circle' };
            case 'Emergency Dispatched': return { bg: '#FEF2F2', text: '#DC2626', label: t('en_route').toUpperCase(), progress: 0.8, progressColor: '#EF4444', icon: 'flash' };
            default: return { bg: '#F8FAFC', text: '#64748B', label: String(s).toUpperCase(), progress: 0.1, progressColor: '#94A3B8', icon: 'document-text' };
        }
    };

    const renderItem = ({ item }) => {
        const info = getStatusInfo(item.status);
        return (
            <TouchableOpacity 
                style={styles.card} 
                activeOpacity={0.7}
                onPress={() => {
                    if (item.status === 'Emergency Dispatched') {
                        navigation.navigate('TrackIncident', { incident: item });
                    }
                }}
            >
                <View style={styles.cardHeader}>
                    <View style={styles.iconContainer}>
                        <Ionicons name={info.icon} size={22} color="#4A5568" />
                    </View>
                    <View style={styles.cardHeaderText}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={styles.cardTitle} numberOfLines={1}>
                            {(item.title === 'New Accident Report' || !item.title) ? t('new_accident_report') : item.title}
                        </Text>
                            <View style={[styles.statusBadge, { backgroundColor: info.bg }]}>
                                <Text style={[styles.statusText, { color: info.text }]}>{info.label}</Text>
                            </View>
                        </View>
                        <Text style={styles.cardDetail}>
                            {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recent'} • Case #{item._id ? String(item._id).slice(-4).toUpperCase() : 'N/A'}
                        </Text>
                    </View>
                </View>
                <View style={styles.progressContainer}>
                    <View style={[styles.progressBar, { width: `${info.progress * 100}%`, backgroundColor: info.progressColor }]} />
                    <View style={styles.progressBg} />
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header Profile Section */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>{t('welcome')}, {user?.name || 'User'}</Text>
                    <Text style={styles.subGreeting}>{t('stay_safe')}</Text>
                </View>
            </View>

            <FlatList
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 100 }}
                refreshing={loading}
                onRefresh={loadData}
                ListHeaderComponent={() => {
                    const activeDispatched = (complaints || []).find(c => c && c.status === 'Emergency Dispatched');
                    return (
                        <View style={styles.content}>
                            {/* LIVE TRACKING BANNER */}
                            {activeDispatched && (
                                <TouchableOpacity
                                    style={styles.liveTrackingBanner}
                                    activeOpacity={0.9}
                                    onPress={() => navigation.navigate('TrackIncident', { incident: activeDispatched })}
                                >
                                    <View style={styles.liveBadge}>
                                        <View style={styles.pulsePoint} />
                                        <Text style={styles.liveBadgeText}>LIVE</Text>
                                    </View>
                                    <View style={{ flex: 1, marginLeft: 12 }}>
                                        <Text style={styles.trackingTitle}>{t('en_route') || 'Responders En Route'}</Text>
                                        <Text style={styles.trackingSub}>{t('track_on_map') || 'Tap to track on map'}</Text>
                                    </View>
                                    <Ionicons name="map" size={24} color="#fff" />
                                </TouchableOpacity>
                            )}

                        {/* Report Button Card */}
                        <TouchableOpacity
                            style={styles.reportMainCard}
                            activeOpacity={0.9}
                            onPress={() => navigation.navigate('Report', { refresh: loadData })}
                        >
                            <View style={styles.reportCardLeft}>
                                <View style={styles.iconCircle}>
                                    <Ionicons name="megaphone" size={24} color="#1E90FF" />
                                </View>
                                <View style={{ marginLeft: 12 }}>
                                    <Text style={styles.reportCardTitle}>{t('report_accident')}</Text>
                                    <Text style={styles.reportCardSub}>{t('tap_to_report')}</Text>
                                </View>
                            </View>
                            <Ionicons name="chevron-forward" size={24} color="#fff" />
                        </TouchableOpacity>

                        {/* EMERGENCY HELP CARD */}
                        <TouchableOpacity
                            style={styles.emergencyCard}
                            activeOpacity={0.9}
                            onPress={() => navigation.navigate('EmergencyContacts')}
                        >
                            <View style={styles.reportCardLeft}>
                                <View style={[styles.iconCircle, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                                    <Ionicons name="warning" size={24} color="#fff" />
                                </View>
                                <View style={{ marginLeft: 12 }}>
                                    <Text style={styles.reportCardTitle}>{t('emergency_help') || 'Emergency Help'}</Text>
                                    <Text style={styles.reportCardSub}>{t('quick_call_assistance') || 'Call Police, Ambulance or Fire'}</Text>
                                </View>
                            </View>
                            <Ionicons name="chevron-forward" size={24} color="#fff" />
                        </TouchableOpacity>

                        {/* Statistics Row */}
                        <View style={styles.statsRow}>
                            <View style={styles.statBox}>
                                <Text style={styles.statNumber}>{complaints.length}</Text>
                                <Text style={styles.statLabel}>{t('reported')}</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={[styles.statNumber, { color: '#F59E0B' }]}>
                                    {complaints.filter(c => c.status !== 'Resolved').length}
                                </Text>
                                <Text style={styles.statLabel}>{t('in_progress')}</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={[styles.statNumber, { color: '#10B981' }]}>
                                    {complaints.filter(c => c.status === 'Resolved').length}
                                </Text>
                                <Text style={styles.statLabel}>{t('resolved')}</Text>
                            </View>
                        </View>

                        {/* Recent Reports Section */}
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>{t('recent_reports')}</Text>
                            <TouchableOpacity>
                                <Text style={styles.viewAllText}>{t('view_all')}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                    );
                }}
                data={complaints}
                keyExtractor={item => item._id}
                renderItem={renderItem}
                ListEmptyComponent={() => (
                    <View style={{ alignItems: 'center', padding: 40 }}>
                        <Text style={{ color: '#A0AEC0', fontSize: 16 }}>{t('no_reports')}</Text>
                    </View>
                )}
            />

            {/* Bottom Navigation */}
            <View style={styles.bottomNav}>
                <TouchableOpacity style={styles.navItem}>
                    <Ionicons name="home" size={24} color="#3B82F6" />
                    <Text style={[styles.navText, { color: '#3B82F6' }]}>{t('dashboard')}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('ReportsList')}>
                    <Ionicons name="document-text-outline" size={24} color="#94A3B8" />
                    <Text style={styles.navText}>{t('reports')}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Profile')}>
                    <Ionicons name="person-outline" size={24} color="#94A3B8" />
                    <Text style={styles.navText}>{t('profile')}</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#1E90FF' },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 20, // Increased to move greeting lower
        paddingBottom: 25 // Increased to move content below lower
    },
    greeting: {
        fontSize: 26, // Increased slightly
        fontWeight: '900', // Made bolder
        color: '#fff',
        letterSpacing: -0.5 // Tighter spacing for modern look
    },
    subGreeting: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.7)', // More translucent
        marginTop: 4 // Added margin
    },
    profileIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
    content: { paddingHorizontal: 20, paddingTop: 10 }, // Added paddingTop
    reportMainCard: { backgroundColor: '#2563EB', borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 15, elevation: 10, marginBottom: 25 },
    reportCardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    iconCircle: { width: 45, height: 45, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    reportCardTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
    reportCardSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
    emergencyCard: { backgroundColor: '#DC2626', borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center', shadowColor: '#DC2626', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 8, marginBottom: 25 },
    liveTrackingBanner: { backgroundColor: '#059669', borderRadius: 16, padding: 15, flexDirection: 'row', alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: '#10B981', shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
    liveBadge: { backgroundColor: '#DC2626', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, flexDirection: 'row', alignItems: 'center' },
    pulsePoint: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff', marginRight: 4, opacity: 0.8 },
    liveBadgeText: { color: '#fff', fontSize: 10, fontWeight: '900' },
    trackingTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
    trackingSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '600' },
    statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
    statBox: { flex: 1, backgroundColor: '#fff', paddingVertical: 18, borderRadius: 14, alignItems: 'center', marginHorizontal: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
    statNumber: { fontSize: 26, fontWeight: '800', color: '#1E293B', marginBottom: 4 },
    statLabel: { fontSize: 12, color: '#64748B', fontWeight: '600' },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    sectionTitle: { fontSize: 14, fontWeight: '700', color: 'rgba(255,255,255,0.6)', letterSpacing: 1 },
    viewAllText: { fontSize: 14, color: '#fff', fontWeight: '600', opacity: 0.8 },
    card: { backgroundColor: '#fff', padding: 15, borderRadius: 16, marginBottom: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
    cardHeader: { flexDirection: 'row', alignItems: 'center' },
    iconContainer: { width: 40, height: 40, backgroundColor: '#F1F5F9', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    cardHeaderText: { marginLeft: 12, flex: 1 },
    cardTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B', flex: 1 },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
    statusText: { fontSize: 10, fontWeight: '800' },
    cardDetail: { fontSize: 13, color: '#64748B', marginTop: 4 },
    progressContainer: { marginTop: 15, height: 4, borderRadius: 2, position: 'relative' },
    progressBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#F1F5F9', borderRadius: 2 },
    progressBar: { position: 'absolute', top: 0, left: 0, bottom: 0, borderRadius: 2, zIndex: 1 },
    helpBanner: { backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 20, padding: 16, borderRadius: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 100 },
    helpIconCircle: { width: 36, height: 36, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
    helpTitle: { color: '#fff', fontSize: 15, fontWeight: '700' },
    helpSub: { color: 'rgba(255,255,255,0.6)', fontSize: 13 },
    bottomNav: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 15,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        paddingBottom: Platform.OS === 'ios' ? 45 : 35
    },
    navItem: { alignItems: 'center' },
    navText: { fontSize: 10, color: '#94A3B8', marginTop: 5, fontWeight: '800', letterSpacing: 0.5 }
});
