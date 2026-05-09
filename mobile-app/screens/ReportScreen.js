import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ScrollView, Alert, ActivityIndicator, Animated } from 'react-native';
import axios from 'axios';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import MapView, { Marker } from 'react-native-maps';
import { useLanguage } from '../services/LanguageContext';
import { API_URL } from '../config';

export default function ReportScreen({ navigation, route }) {
    const { t } = useLanguage();
    const [title, setTitle] = useState('');
    const [date, setDate] = useState(new Date());
    const [incidentDate, setIncidentDate] = useState(new Date().toLocaleDateString());
    const [incidentTime, setIncidentTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [description, setDescription] = useState('');
    const [mediaItems, setMediaItems] = useState([]);
    const [location, setLocation] = useState(null);
    const [address, setAddress] = useState('Fetching...');
    const [loading, setLoading] = useState(false);

    // Recording state
    const [recording, setRecording] = useState(null);
    const [sound, setSound] = useState(null);
    const [voiceMsgUri, setVoiceMsgUri] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const pulseAnim = useState(new Animated.Value(1))[0];

    const fetchLocation = async () => {
        try {
            setAddress('Detecting location...');
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Please allow location access to pin the incident location.');
                setAddress('Permission denied');
                return;
            }

            let loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
            setLocation(loc.coords);

            let reverseGeocode = await Location.reverseGeocodeAsync({
                latitude: loc.coords.latitude,
                longitude: loc.coords.longitude
            });

            if (reverseGeocode.length > 0) {
                const place = reverseGeocode[0];
                setAddress(`${place.name || place.street}, ${place.city}, ${place.region}`);
            }
        } catch (error) {
            setAddress('Failed to detect location');
            Alert.alert('Location Error', 'Could not fetch your current location.');
        }
    };

    useEffect(() => {
        fetchLocation();
        return () => {
            if (sound) {
                sound.unloadAsync();
            }
        };
    }, [sound]);

    // Voice recording logic
    async function startRecording() {
        try {
            await Audio.requestPermissionsAsync();
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });

            const { recording } = await Audio.Recording.createAsync(
                Audio.RecordingOptionsPresets.HIGH_QUALITY
            );
            setRecording(recording);
            setIsRecording(true);

            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1.2, duration: 500, useNativeDriver: true }),
                    Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true })
                ])
            ).start();
        } catch (err) {
            Alert.alert('Failed to start recording', err.message);
        }
    }

    async function stopRecording() {
        setRecording(undefined);
        setIsRecording(false);
        pulseAnim.setValue(1);
        await recording.stopAndUnloadAsync();
        const uri = recording.getURI();
        setVoiceMsgUri(uri);
    }

    async function playSound() {
        try {
            if (sound) {
                await sound.unloadAsync();
            }
            const { sound: newSound } = await Audio.Sound.createAsync(
                { uri: voiceMsgUri },
                { shouldPlay: true }
            );
            setSound(newSound);
            setIsPlaying(true);
            newSound.setOnPlaybackStatusUpdate((status) => {
                if (status.didJustFinish) {
                    setIsPlaying(false);
                }
            });
        } catch (error) {
            Alert.alert('Error', 'Could not play the recording.');
        }
    }

    async function stopSound() {
        if (sound) {
            await sound.stopAsync();
            setIsPlaying(false);
        }
    }

    const deleteRecording = () => {
        setVoiceMsgUri(null);
        if (sound) {
            sound.unloadAsync();
            setSound(null);
        }
        setIsPlaying(false);
    };

    const pickMedia = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.All,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
        });

        if (!result.canceled) {
            setMediaItems([...mediaItems, { uri: result.assets[0].uri, type: result.assets[0].type }]);
        }
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(false);
        if (selectedDate) {
            setDate(selectedDate);
            setIncidentDate(selectedDate.toLocaleDateString());
        }
    };

    const onTimeChange = (event, selectedTime) => {
        setShowTimePicker(false);
        if (selectedTime) {
            setDate(selectedTime);
            setIncidentTime(selectedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        }
    };

    const removeMedia = (index) => {
        const newItems = [...mediaItems];
        newItems.splice(index, 1);
        setMediaItems(newItems);
    };

    const uploadFiles = async (files, voiceUri) => {
        const formData = new FormData();

        if (files && files.length > 0) {
            files.forEach((file, index) => {
                const filename = file.uri.split('/').pop();
                const match = /\.(\w+)$/.exec(filename);
                const type = match ? `image/${match[1]}` : `image`;
                formData.append('files', {
                    uri: file.uri,
                    name: filename,
                    type,
                });
            });
        }

        if (voiceUri) {
            let filename = voiceUri.split('/').pop();
            // Ensure filename has .m4a extension
            if (!filename.toLowerCase().endsWith('.m4a')) {
                filename += '.m4a';
            }
            formData.append('files', {
                uri: voiceUri,
                name: filename,
                type: 'audio/m4a', // Default for recording
            });
        }

        const token = await AsyncStorage.getItem('userToken');
        const { data } = await axios.post(`${API_URL}/upload`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                Authorization: `Bearer ${token}`
            }
        });

        return data.data; // Array of {url, type}
    };

    const submitReport = async (isDraft = false) => {
        if (!isDraft && (!description || !location)) {
            Alert.alert('Error', 'Please provide a description and ensure location is tagged.');
            return;
        }

        try {
            setLoading(true);
            const token = await AsyncStorage.getItem('userToken');

            let serverMedia = [];
            let serverVoice = null;

            if (!isDraft && (mediaItems.length > 0 || voiceMsgUri)) {
                const uploaded = await uploadFiles(mediaItems, voiceMsgUri);

                // Separate media and voice based on types returned from server
                uploaded.forEach(item => {
                    if (item.type === 'audio') {
                        serverVoice = item.url;
                    } else {
                        serverMedia.push(item);
                    }
                });
            }

            const payload = {
                title: title || "New Accident Report",
                incidentDate,
                incidentTime,
                description,
                location: {
                    latitude: location?.latitude || 6.9271, // Default to Colombo for testing
                    longitude: location?.longitude || 79.8612,
                    address: address !== 'Fetching...' ? address : 'Manual/Unknown Location'
                },
                media: serverMedia.length > 0 ? serverMedia : mediaItems.map(m => ({ url: m.uri, type: m.type === 'video' ? 'video' : 'image' })),
                voiceMessage: serverVoice || voiceMsgUri,
                status: isDraft ? 'Draft' : 'Pending'
            };

            await axios.post(`${API_URL}/complaints`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            Alert.alert(t('success'), isDraft ? 'Draft saved locally.' : 'Complaint submitted successfully.');
            navigation.goBack();
        } catch (error) {
            console.error('Submission error:', error);
            Alert.alert('Error', error.response?.data?.error || 'Server error during submission');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('report_accident')}</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* INCIDENT DETAILS SECTION */}
                <View style={styles.sectionContainer}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="calendar-outline" size={20} color="#3B82F6" />
                        <Text style={styles.sectionTitle}>{t('incident_details')}</Text>
                    </View>

                    <View style={styles.row}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t('date')}</Text>
                            <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
                                <Text style={styles.inputText}>{incidentDate}</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t('time')}</Text>
                            <TouchableOpacity style={styles.input} onPress={() => setShowTimePicker(true)}>
                                <Text style={styles.inputText}>{incidentTime}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {showDatePicker && (
                        <DateTimePicker
                            value={date}
                            mode="date"
                            display="default"
                            onChange={onDateChange}
                        />
                    )}

                    {showTimePicker && (
                        <DateTimePicker
                            value={date}
                            mode="time"
                            display="default"
                            onChange={onTimeChange}
                        />
                    )}

                    <View style={styles.locationCard}>
                        {location && (
                            <View style={styles.mapWrapper}>
                                <MapView
                                    style={styles.map}
                                    region={{
                                        latitude: location.latitude,
                                        longitude: location.longitude,
                                        latitudeDelta: 0.005,
                                        longitudeDelta: 0.005,
                                    }}
                                    scrollEnabled={true}
                                    zoomEnabled={true}
                                >
                                    <Marker
                                        coordinate={{
                                            latitude: location.latitude,
                                            longitude: location.longitude,
                                        }}
                                        title={t('current_location')}
                                        description={address}
                                    />
                                </MapView>
                            </View>
                        )}
                        <View style={styles.locationInfo}>
                            <View style={styles.locationIcon}>
                                <Ionicons name="location-outline" size={20} color="#3B82F6" />
                            </View>
                            <View>
                                <Text style={styles.locationLabel}>{t('current_location')}</Text>
                                <Text style={styles.addressText} numberOfLines={1}>{address}</Text>
                            </View>
                        </View>
                        <TouchableOpacity style={styles.pinBtn} onPress={fetchLocation}>
                            <Ionicons name="navigate-circle-outline" size={20} color="#fff" />
                            <Text style={styles.pinBtnText}>{t('pin_location')}</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* DESCRIPTION SECTION */}
                <View style={styles.sectionContainer}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="document-text-outline" size={20} color="#3B82F6" />
                        <Text style={styles.sectionTitle}>{t('description')}</Text>
                    </View>
                    <TextInput
                        style={styles.textArea}
                        placeholder={t('description_placeholder')}
                        multiline
                        numberOfLines={4}
                        value={description}
                        onChangeText={setDescription}
                    />
                </View>

                {/* VOICE MESSAGE SECTION */}
                <View style={styles.sectionContainer}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="mic-outline" size={20} color="#3B82F6" />
                        <Text style={styles.sectionTitle}>{t('voice_message')}</Text>
                    </View>
                    <View style={styles.recordingBox}>
                        {!voiceMsgUri ? (
                            <>
                                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                                    <TouchableOpacity
                                        style={[styles.recordBtn, isRecording && styles.recordingActive]}
                                        onPressIn={startRecording}
                                        onPressOut={stopRecording}
                                    >
                                        <Ionicons name={isRecording ? "mic" : "mic-outline"} size={32} color="#fff" />
                                    </TouchableOpacity>
                                </Animated.View>
                                <Text style={styles.recordStatus}>{isRecording ? "Recording..." : t('record_tap')}</Text>
                                <Text style={styles.recordHint}>{t('record_hint')}</Text>
                            </>
                        ) : (
                            <View style={styles.playbackContainer}>
                                <TouchableOpacity
                                    style={styles.playBtn}
                                    onPress={isPlaying ? stopSound : playSound}
                                >
                                    <Ionicons name={isPlaying ? "stop" : "play"} size={32} color="#fff" />
                                </TouchableOpacity>
                                <View style={styles.playbackInfo}>
                                    <Text style={styles.voiceAttached}>Voice Message Ready</Text>
                                    <TouchableOpacity onPress={deleteRecording}>
                                        <Text style={styles.deleteText}>Delete and Re-record</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
                    </View>
                </View>

                {/* EVIDENCE SECTION */}
                <View style={styles.sectionContainer}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="camera-outline" size={20} color="#3B82F6" />
                        <Text style={styles.sectionTitle}>{t('evidence')}</Text>
                    </View>
                    <View style={styles.mediaList}>
                        {mediaItems.map((item, index) => (
                            <View key={index} style={styles.mediaWrapper}>
                                <Image source={{ uri: item.uri }} style={styles.mediaItem} />
                                <TouchableOpacity style={styles.removeMedia} onPress={() => removeMedia(index)}>
                                    <Ionicons name="close-circle" size={20} color="#EF4444" />
                                </TouchableOpacity>
                            </View>
                        ))}
                        <TouchableOpacity style={styles.addMediaBtn} onPress={pickMedia}>
                            <MaterialIcons name="add-a-photo" size={24} color="#94A3B8" />
                            <Text style={styles.addMediaText}>{t('evidence_add')}</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* BUTTONS */}
                <View style={styles.footer}>
                    <TouchableOpacity style={styles.submitBtn} onPress={() => submitReport(false)} disabled={loading}>
                        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>{t('submit_report')}</Text>}
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.draftBtn} onPress={() => submitReport(true)}>
                        <Text style={styles.draftBtnText}>{t('save_draft')}</Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#1E90FF' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#1E90FF', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
    scrollContent: { padding: 16 },
    sectionContainer: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
    sectionTitle: { fontSize: 12, fontWeight: '800', color: '#64748B', marginLeft: 8, letterSpacing: 0.5 },
    row: { flexDirection: 'row', justifyContent: 'space-between' },
    inputGroup: { flex: 0.48 },
    label: { fontSize: 13, fontWeight: '600', color: '#4A5568', marginBottom: 8 },
    input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, padding: 12, fontSize: 15, color: '#1A202C', justifyContent: 'center' },
    inputText: { fontSize: 15, color: '#1A202C' },
    locationCard: { backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, marginTop: 16, borderWidth: 1, borderColor: '#E2E8F0' },
    locationInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    locationIcon: { width: 36, height: 36, borderRadius: 8, backgroundColor: '#EBF8FF', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    locationLabel: { fontSize: 13, fontWeight: '700', color: '#1A202C' },
    addressText: { fontSize: 12, color: '#64748B', marginTop: 2, width: 220 },
    mapWrapper: {
        height: 180,
        width: '100%',
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    map: {
        width: '100%',
        height: '100%',
    },
    pinBtn: { backgroundColor: '#2563EB', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 8 },
    pinBtnText: { color: '#fff', fontWeight: '700', marginLeft: 8, fontSize: 14 },
    textArea: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, padding: 12, fontSize: 15, height: 100, textAlignVertical: 'top' },
    recordingBox: { backgroundColor: '#F0F9FF', borderRadius: 12, padding: 24, alignItems: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#3B82F650' },
    recordBtn: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#2563EB', justifyContent: 'center', alignItems: 'center', shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 8 },
    recordingActive: { backgroundColor: '#EF4444' },
    recordStatus: { marginTop: 16, fontSize: 15, fontWeight: '700', color: '#2563EB' },
    recordHint: { fontSize: 12, color: '#64748B', marginTop: 4, textAlign: 'center' },
    playbackContainer: { flexDirection: 'row', alignItems: 'center', width: '100%', paddingHorizontal: 10 },
    playBtn: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center', marginRight: 20 },
    playbackInfo: { flex: 1 },
    voiceAttached: { color: '#10B981', fontWeight: '700', fontSize: 15 },
    deleteText: { color: '#EF4444', fontWeight: '600', fontSize: 13, marginTop: 4 },
    mediaList: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    mediaWrapper: { width: 100, height: 100, borderRadius: 12, overflow: 'hidden', position: 'relative' },
    mediaItem: { width: '100%', height: '100%' },
    removeMedia: { position: 'absolute', top: 4, right: 4, backgroundColor: '#fff', borderRadius: 10 },
    addMediaBtn: { width: 100, height: 100, borderRadius: 12, backgroundColor: '#F8FAFC', borderStyle: 'dashed', borderWidth: 1, borderColor: '#CBD5E1', justifyContent: 'center', alignItems: 'center' },
    addMediaText: { fontSize: 10, fontWeight: '800', color: '#94A3B8', marginTop: 8 },
    footer: { marginTop: 24, marginBottom: 40 },
    submitBtn: { backgroundColor: '#2563EB', padding: 18, borderRadius: 12, alignItems: 'center', shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 8 },
    submitBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    draftBtn: { padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 12, borderWidth: 1, borderColor: '#2563EB30', backgroundColor: '#fff' },
    draftBtnText: { color: '#2563EB', fontSize: 16, fontWeight: '700' }
});
