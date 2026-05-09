import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
    Platform,
    Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../services/LanguageContext';

export default function EmergencyContactsScreen({ navigation }) {
    const { t } = useLanguage();

    const SYSTEM_EMERGENCY_NUMBERS = [
        { name: t('police'), phone: '119', icon: 'shield-checkmark', color: '#B91C1C' },
        { name: t('ambulance'), phone: '1990', icon: 'medical', color: '#DC2626' },
        { name: t('fire'), phone: '110', icon: 'flame', color: '#EA580C' },
    ];

    const handleCall = (phone) => {
        Linking.openURL(`tel:${phone}`).catch(err =>
            Alert.alert('Error', 'Unable to make a call at this time.')
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={28} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('emergency_help')}</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <View style={styles.heroSection}>
                    <View style={styles.iconCircle}>
                        <Ionicons name="warning" size={40} color="#fff" />
                    </View>
                    <Text style={styles.heroTitle}>{t('need_assistance')}</Text>
                    <Text style={styles.heroSubtitle}>
                        {t('quick_access')}
                    </Text>
                </View>

                {/* System Emergency Numbers Section */}
                <View style={styles.systemContactsList}>
                    {SYSTEM_EMERGENCY_NUMBERS.map((item, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.systemContactCard}
                            onPress={() => handleCall(item.phone)}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.systemIconBox, { backgroundColor: item.color }]}>
                                <Ionicons name={item.icon} size={24} color="#fff" />
                            </View>
                            <View style={styles.contactInfo}>
                                <Text style={styles.systemContactName}>{item.name}</Text>
                                <Text style={styles.systemContactPhone}>{item.phone}</Text>
                            </View>
                            <View style={styles.callActionButton}>
                                <Ionicons name="call" size={18} color="#fff" />
                                <Text style={styles.callActionText}>{t('call')}</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.noteBox}>
                    <Ionicons name="information-circle" size={20} color="rgba(255,255,255,0.6)" />
                    <Text style={styles.noteText}>
                        {t('note')}
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#7F1D1D', // Deep Red
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#fff',
        letterSpacing: 0.5,
    },
    scrollContent: {
        padding: 20,
    },
    heroSection: {
        alignItems: 'center',
        marginBottom: 32,
        marginTop: 10,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    heroTitle: {
        fontSize: 24,
        fontWeight: '900',
        color: '#fff',
        marginBottom: 8,
    },
    heroSubtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.7)',
        textAlign: 'center',
        paddingHorizontal: 20,
        lineHeight: 20,
    },
    systemContactsList: {
        marginBottom: 24,
    },
    systemContactCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 14,
        borderRadius: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    systemIconBox: {
        width: 48,
        height: 48,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    systemContactName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
    },
    systemContactPhone: {
        fontSize: 14,
        color: '#DC2626',
        fontWeight: '800',
        marginTop: 2,
    },
    callActionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#DC2626',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
    },
    callActionText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '900',
        marginLeft: 4,
    },
    contactInfo: {
        flex: 1,
    },
    noteBox: {
        marginTop: 10,
        padding: 20,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.05)',
        flexDirection: 'row',
        alignItems: 'center',
    },
    noteText: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 12,
        marginLeft: 10,
        flex: 1,
        lineHeight: 18,
        fontStyle: 'italic',
    },
});
