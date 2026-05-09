import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, TextInput, ActivityIndicator, StatusBar, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useLanguage } from '../services/LanguageContext';
import { API_URL } from '../config';

export default function ReportsListScreen({ navigation }) {
    const { t } = useLanguage();
    const [reports, setReports] = useState([]);
    const [filteredReports, setFilteredReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('All');

    const filters = ['All', 'Pending', 'Under Review', 'Resolved'];

    const getTranslatedFilter = (filter) => {
        const f = filter || 'Pending';
        switch (f) {
            case 'All': return t('all');
            case 'Pending': return t('pending');
            case 'Investigating': return t('under_review');
            case 'Under Review': return t('under_review');
            case 'Resolved': return t('resolved_status');
            case 'Emergency Dispatched': return t('en_route');
            default: return String(f);
        }
    };

    const fetchReports = async () => {
        try {
            setLoading(true);
            const token = await AsyncStorage.getItem('userToken');
            const response = await axios.get(`${API_URL}/complaints`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setReports(response.data.data);
                setFilteredReports(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching reports:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchReports();
        }, [])
    );

    useEffect(() => {
        let filtered = reports;

        // Apply Status Filter
        if (activeFilter !== 'All') {
            filtered = filtered.filter(item => item.status === activeFilter);
        }

        // Apply Search
        if (searchQuery) {
            filtered = filtered.filter(item =>
                item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (item._id && item._id.toLowerCase().includes(searchQuery.toLowerCase()))
            );
        }

        setFilteredReports(filtered);
    }, [searchQuery, activeFilter, reports]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return { bg: '#FFF7ED', text: '#C2410C' };
            case 'In Review':
            case 'Under Review': return { bg: '#EFF6FF', text: '#1D4ED8' };
            case 'Resolved': return { bg: '#F0FDF4', text: '#15803D' };
            default: return { bg: '#F1F5F9', text: '#475569' };
        }
    };

    const renderReportItem = ({ item }) => {
        const statusColors = getStatusColor(item.status);
        const date = item.incidentDate || new Date(item.createdAt).toLocaleDateString();
        const time = item.incidentTime || new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        return (
            <TouchableOpacity
                style={styles.reportCard}
                onPress={() => {
                    if (item.status === 'Emergency Dispatched') {
                        navigation.navigate('TrackIncident', { incident: item });
                    } else {
                        // Optionally show a toast saying "Tracking only available when dispatched"
                    }
                }}
            >
                <View style={styles.cardHeader}>
                    <View style={[styles.statusBadge, { backgroundColor: statusColors.bg }]}>
                        <Text style={[styles.statusText, { color: statusColors.text }]}>
                            {String(getTranslatedFilter(item.status)).toUpperCase()}
                        </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                </View>

                <Text style={styles.reportTitle}>
                    {item.title === 'New Accident Report' ? t('new_accident_report') : item.title}
                </Text>
                <Text style={styles.caseId}>{t('case')}: #SR-{item._id ? item._id.slice(-4).toUpperCase() : 'XXXX'}</Text>

                <View style={styles.dateTimeContainer}>
                    <Ionicons name="calendar-outline" size={14} color="#94A3B8" />
                    <Text style={styles.dateTimeText}>{date} • {time}</Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>{t('reports')}</Text>
            </View>

            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Ionicons name="search-outline" size={20} color="#94A3B8" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder={t('search_placeholder')}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholderTextColor="#94A3B8"
                    />
                </View>
            </View>

            <View style={styles.filterContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
                    {filters.map((filter) => (
                        <TouchableOpacity
                            key={filter}
                            style={[
                                styles.filterTab,
                                activeFilter === filter && styles.filterTabActive
                            ]}
                            onPress={() => setActiveFilter(filter)}
                        >
                            <Text style={[
                                styles.filterText,
                                activeFilter === filter && styles.filterTextActive
                            ]}>
                                {getTranslatedFilter(filter)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#FFFFFF" />
                </View>
            ) : (
                <FlatList
                    data={filteredReports}
                    renderItem={renderReportItem}
                    keyExtractor={item => item._id}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={() => (
                        <View style={styles.centerContainer}>
                            <Ionicons name="document-text-outline" size={60} color="rgba(255,255,255,0.3)" />
                            <Text style={styles.emptyText}>{t('no_reports_found')}</Text>
                        </View>
                    )}
                />
            )}

            {/* Bottom Navigation */}
            <View style={styles.bottomNav}>
                <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Dashboard')}>
                    <Ionicons name="home-outline" size={24} color="#94A3B8" />
                    <Text style={styles.navText}>{t('home')}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem}>
                    <Ionicons name="document-text" size={24} color="#1E90FF" />
                    <Text style={[styles.navText, { color: '#1E90FF' }]}>{t('reports')}</Text>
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
    header: { paddingHorizontal: 24, paddingVertical: 15 },
    headerTitle: { fontSize: 24, fontWeight: '800', color: '#FFFFFF' },
    searchContainer: { paddingHorizontal: 20, marginBottom: 15 },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        paddingHorizontal: 15,
        height: 50,
    },
    searchInput: { flex: 1, marginLeft: 10, fontSize: 15, color: '#1E293B' },
    filterContainer: { marginBottom: 15 },
    filterScroll: { paddingHorizontal: 20 },
    filterTab: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
        marginRight: 10,
    },
    filterTabActive: { backgroundColor: '#2563EB' },
    filterText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
    filterTextActive: { color: '#FFFFFF' },
    listContent: { paddingHorizontal: 20, paddingBottom: 100 },
    reportCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
    statusText: { fontSize: 10, fontWeight: '800' },
    reportTitle: { fontSize: 17, fontWeight: '700', color: '#1E293B', marginBottom: 4 },
    caseId: { fontSize: 13, color: '#64748B', marginBottom: 10 },
    dateTimeContainer: { flexDirection: 'row', alignItems: 'center' },
    dateTimeText: { fontSize: 12, color: '#94A3B8', marginLeft: 6 },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
    emptyText: { color: 'rgba(255,255,255,0.6)', fontSize: 16, marginTop: 10 },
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
