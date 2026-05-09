import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Animated, Dimensions } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../services/LanguageContext';

import SocketService from '../services/SocketService';

const { width, height } = Dimensions.get('window');

export default function TrackIncidentScreen({ route, navigation }) {
    const { t } = useLanguage();
    const { incident } = route.params;
    
    const [mapReady, setMapReady] = useState(false);
    const mapRef = useRef(null);

    // Responders state
    const [policePos, setPolicePos] = useState(null);
    const [ambulancePos, setAmbulancePos] = useState(null);
    const [firePos, setFirePos] = useState(null);

    const [etaPolice, setEtaPolice] = useState(null); 
    const [etaAmbulance, setEtaAmbulance] = useState(null); 
    const [etaFire, setEtaFire] = useState(null); 
    
    // Global ETA is the minimum of available ETAs (First Responder)
    const eta = [etaPolice, etaAmbulance, etaFire].filter(e => e !== null).sort((a,b) => a-b)[0] ?? null;

    // Calculate distance in km
    const getDistanceKm = (lat1, lon1, lat2, lon2) => {
        const R = 6371; // Earth radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
            Math.sin(dLon/2) * Math.sin(dLon/2); 
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
        return R * c; 
    };
    useEffect(() => {
        // Connect and join room
        SocketService.connect();
        SocketService.joinRoom(incident._id);

        // Listen for updates
        SocketService.on('location_updated', (data) => {
            const { role, coords } = data;
            
            // Validate coordinates before updating state
            if (!coords || typeof coords.latitude !== 'number' || typeof coords.longitude !== 'number') {
                console.warn(`Invalid coordinates received for ${role}:`, coords);
                return;
            }

            const dist = getDistanceKm(coords.latitude, coords.longitude, incident.location.latitude, incident.location.longitude);
            let calculatedEta = 0;
            if (dist >= 0.05) {
                calculatedEta = Math.max(1, Math.ceil(dist * 2)); // Assume ~30km/h
            }

            if (role === 'Police') {
                setPolicePos(coords);
                setEtaPolice(calculatedEta);
            }
            if (role === 'Ambulance') {
                setAmbulancePos(coords);
                setEtaAmbulance(calculatedEta);
            }
            if (role === 'Fire') {
                setFirePos(coords);
                setEtaFire(calculatedEta);
            }
        });

        return () => {
            SocketService.off('location_updated');
        };
    }, [incident._id]);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#1E293B" />
                </TouchableOpacity>
                <View>
                    <Text style={styles.headerTitle}>{t('live_tracking') || 'Live Incident Tracking'}</Text>
                    <Text style={styles.headerSub}>Case #{incident._id.slice(-6).toUpperCase()}</Text>
                </View>
            </View>

            <MapView
                ref={mapRef}
                style={styles.map}
                initialRegion={{
                    latitude: incident.location.latitude,
                    longitude: incident.location.longitude,
                    latitudeDelta: 0.04,
                    longitudeDelta: 0.04,
                }}
                onMapReady={() => setMapReady(true)}
            >
                {/* Incident Location */}
                {incident?.location?.latitude && incident?.location?.longitude && (
                    <Marker 
                        coordinate={{
                            latitude: incident.location.latitude,
                            longitude: incident.location.longitude
                        }} 
                        title="Incident Location"
                    >
                        <View style={styles.incidentMarker}>
                            <View style={styles.incidentInner} />
                        </View>
                    </Marker>
                )}

                {/* Responders */}
                {policePos && (
                    <Marker coordinate={policePos} title="Police">
                        <View style={[styles.responderMarker, { backgroundColor: '#3B82F6' }]}>
                            <Ionicons name="car-sport" size={18} color="#fff" />
                        </View>
                    </Marker>
                )}

                {ambulancePos && (
                    <Marker coordinate={ambulancePos} title="Ambulance">
                        <View style={[styles.responderMarker, { backgroundColor: '#10B981' }]}>
                            <Ionicons name="medkit" size={18} color="#fff" />
                        </View>
                    </Marker>
                )}

                {firePos && (
                    <Marker coordinate={firePos} title="Fire">
                        <View style={[styles.responderMarker, { backgroundColor: '#EF4444' }]}>
                            <Ionicons name="flame" size={18} color="#fff" />
                        </View>
                    </Marker>
                )}

                {/* Removed straight dashed line for a cleaner, professional look */}
            </MapView>

            <View style={styles.trackingInfo}>
                <View style={styles.etaCard}>
                    <View style={styles.etaInfo}>
                        <Text style={styles.etaLabel}>{t('estimated_arrival')}</Text>
                        <Text style={styles.etaValue}>
                            {eta === null ? '--' : (eta === 0 ? 'Arrived' : `${eta} mins`)}
                        </Text>
                    </View>
                    <View style={styles.vDivider} />
                    <View style={styles.statusInfo}>
                        <Text style={styles.statusLabel}>{t('status')}</Text>
                        <Text style={[styles.statusValue, eta === 0 && { color: '#2563EB' }]}>
                            {eta === 0 ? t('arrived') : t('en_route')}
                        </Text>
                    </View>
                </View>

                <View style={styles.respondersRow}>
                    <View style={styles.responderItem}>
                        <View style={[styles.miniIcon, { backgroundColor: '#3B82F6' }]}>
                            <Ionicons name="shield-checkmark" size={16} color="#fff" />
                        </View>
                        <Text style={styles.responderName}>Police</Text>
                        {etaPolice !== null && (
                            <Text style={styles.individualEta}>{etaPolice === 0 ? 'Arrived' : `${etaPolice}m`}</Text>
                        )}
                    </View>
                    <View style={styles.responderItem}>
                        <View style={[styles.miniIcon, { backgroundColor: '#10B981' }]}>
                            <Ionicons name="medical" size={16} color="#fff" />
                        </View>
                        <Text style={styles.responderName}>Ambulance</Text>
                        {etaAmbulance !== null && (
                            <Text style={styles.individualEta}>{etaAmbulance === 0 ? 'Arrived' : `${etaAmbulance}m`}</Text>
                        )}
                    </View>
                    <View style={styles.responderItem}>
                        <View style={[styles.miniIcon, { backgroundColor: '#EF4444' }]}>
                            <Ionicons name="flame" size={16} color="#fff" />
                        </View>
                        <Text style={styles.responderName}>Fire</Text>
                        {etaFire !== null && (
                            <Text style={styles.individualEta}>{etaFire === 0 ? 'Arrived' : `${etaFire}m`}</Text>
                        )}
                    </View>
                </View>

                <TouchableOpacity style={styles.callHelpBtn} onPress={() => navigation.navigate('EmergencyContacts')}>
                    <Ionicons name="call" size={20} color="#fff" />
                    <Text style={styles.callHelpText}>{t('emergency_help')}</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    headerTitle: { fontSize: 18, fontWeight: '800', color: '#1E293B' },
    headerSub: { fontSize: 12, color: '#64748B', fontWeight: '600' },
    map: { flex: 1 },
    incidentMarker: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#EF444420', justifyContent: 'center', alignItems: 'center' },
    incidentInner: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#EF4444', borderWidth: 2, borderColor: '#fff' },
    responderMarker: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 5 },
    trackingInfo: { backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, shadowColor: '#000', shadowOffset: { width: 0, height: -5 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 15 },
    etaCard: { flexDirection: 'row', backgroundColor: '#F8FAFC', borderRadius: 20, padding: 20, marginBottom: 20 },
    etaInfo: { flex: 1 },
    etaLabel: { fontSize: 12, color: '#64748B', fontWeight: '600', marginBottom: 4 },
    etaValue: { fontSize: 22, fontWeight: '900', color: '#1E293B' },
    vDivider: { width: 1, backgroundColor: '#E2E8F0', marginHorizontal: 20 },
    statusInfo: { flex: 1 },
    statusLabel: { fontSize: 12, color: '#64748B', fontWeight: '600', marginBottom: 4 },
    statusValue: { fontSize: 16, fontWeight: '800', color: '#10B981' },
    respondersRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
    responderItem: { alignItems: 'center' },
    miniIcon: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
    responderName: { fontSize: 11, fontWeight: '700', color: '#64748B' },
    individualEta: { fontSize: 10, fontWeight: '800', color: '#1E293B', marginTop: 2 },
    callHelpBtn: { backgroundColor: '#EF4444', borderRadius: 16, paddingVertical: 15, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', shadowColor: '#EF4444', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
    callHelpText: { color: '#fff', fontSize: 16, fontWeight: '800', marginLeft: 10 }
});
