import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, Image, StatusBar, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useLanguage } from '../services/LanguageContext';

export default function ProfileScreen({ navigation }) {
    const { t } = useLanguage();
    const [user, setUser] = useState(null);

    const loadUser = async () => {
        try {
            const userData = await AsyncStorage.getItem('userData');
            if (userData) {
                setUser(JSON.parse(userData));
            }
        } catch (error) {
            console.log('Error loading user data', error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadUser();
        }, [])
    );

    const handleLogout = async () => {
        await AsyncStorage.clear();
        navigation.replace('Login');
    };

    if (!user) {
        return (
            <SafeAreaView style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#3B82F6" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerIconButton}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('profile')}</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Profile Top Section */}
                <View style={styles.profileTopContainer}>
                    <View style={styles.avatarWrapper}>
                        <View style={styles.avatarCircle}>
                            {user.profilePhoto ? (
                                <Image source={{ uri: user.profilePhoto }} style={styles.avatarImage} />
                            ) : (
                                <Ionicons name="person" size={70} color="#CBD5E0" />
                            )}
                        </View>
                        <TouchableOpacity
                            style={styles.editAvatarButton}
                            onPress={() => navigation.navigate('PersonalInfo')}
                        >
                            <Ionicons name="pencil" size={16} color="#3498DB" />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.userName}>{user.name}</Text>
                    <Text style={styles.userEmail}>{user.email}</Text>

                    <View style={styles.verifiedBadge}>
                        <Ionicons name="checkmark-circle" size={14} color="#fff" />
                        <Text style={styles.verifiedText}>VERIFIED MEMBER</Text>
                    </View>
                </View>

                {/* Info Section - Phone */}
                <View style={styles.sectionContainer}>
                    <TouchableOpacity style={styles.card}>
                        <View style={styles.cardIconBox}>
                            <Ionicons name="call" size={22} color="#3B82F6" />
                        </View>
                        <View style={styles.cardContent}>
                            <Text style={styles.cardLabel}>{t('phone_number')}</Text>
                            <Text style={styles.cardValue}>{user.phone || t('call')}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#CBD5E0" />
                    </TouchableOpacity>
                </View>

                {/* Account Settings Section */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>{t('account_settings')}</Text>
                    <View style={styles.multiCard}>
                        <TouchableOpacity
                            style={styles.multiCardRow}
                            onPress={() => navigation.navigate('PersonalInfo')}
                        >
                            <Ionicons name="person-outline" size={22} color="#718096" style={styles.rowIcon} />
                            <Text style={styles.rowText}>{t('personal_info')}</Text>
                            <Ionicons name="chevron-forward" size={20} color="#CBD5E0" />
                        </TouchableOpacity>
                        <View style={styles.divider} />
                        <TouchableOpacity
                            style={styles.multiCardRow}
                            onPress={() => navigation.navigate('Language')}
                        >
                            <Ionicons name="globe-outline" size={22} color="#718096" style={styles.rowIcon} />
                            <Text style={styles.rowText}>{t('language_preferences')}</Text>
                            <Ionicons name="chevron-forward" size={20} color="#CBD5E0" />
                        </TouchableOpacity>
                    </View>
                </View>



                {/* Log Out Button */}
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={22} color="#EF4444" style={{ marginRight: 10 }} />
                    <Text style={styles.logoutBtnText}>{t('logout')}</Text>
                </TouchableOpacity>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.versionText}>Safe Report App {t('version')} 2.4.1</Text>
                    <View style={styles.footerLinks}>
                        <TouchableOpacity><Text style={styles.footerLinkText}>{t('terms_service')}</Text></TouchableOpacity>
                        <TouchableOpacity><Text style={styles.footerLinkText}>{t('privacy_policy')}</Text></TouchableOpacity>
                    </View>
                </View>

            </ScrollView>

            {/* Bottom Tab Mockup */}
            <View style={styles.bottomTab}>
                <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('Dashboard')}>
                    <Ionicons name="home" size={24} color="#94A3B8" />
                    <Text style={styles.tabText}>{t('home')}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('ReportsList')}>
                    <Ionicons name="document-text" size={24} color="#94A3B8" />
                    <Text style={styles.tabText}>{t('reports')}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabItem}>
                    <Ionicons name="person-circle" size={26} color="#3B82F6" />
                    <Text style={[styles.tabText, { color: '#3B82F6' }]}>{t('profile')}</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1E90FF', // Changed to Blue
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1E90FF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: 'rgba(255,255,255,0.1)', // Translucent header
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    headerIconButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff', // White text on blue
    },
    scrollContent: {
        paddingBottom: 100,
    },
    profileTopContainer: {
        alignItems: 'center',
        paddingVertical: 35,
        backgroundColor: 'transparent',
    },
    avatarWrapper: {
        position: 'relative',
        marginBottom: 20,
    },
    avatarCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(255,255,255,0.2)', // Translucent circle
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.3)',
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    editAvatarButton: {
        position: 'absolute',
        bottom: 5,
        right: 5,
        backgroundColor: '#fff',
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#1E90FF',
    },
    userName: {
        fontSize: 24,
        fontWeight: '800',
        color: '#fff',
        marginBottom: 4,
    },
    userEmail: {
        fontSize: 15,
        color: 'rgba(255,255,255,0.8)',
        marginBottom: 15,
    },
    verifiedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    verifiedText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '800',
        marginLeft: 6,
        letterSpacing: 0.5,
    },
    sectionContainer: {
        paddingHorizontal: 20,
        marginTop: 25,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: 'rgba(255,255,255,0.7)',
        marginBottom: 12,
        letterSpacing: 1,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 4,
    },
    cardHighlight: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 4,
    },
    cardIconBox: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardContent: {
        flex: 1,
        marginLeft: 15,
    },
    cardLabel: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    cardValue: {
        fontSize: 18,
        color: '#1E293B',
        fontWeight: '700',
        marginTop: 2,
    },
    cardTitleText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1E293B',
    },
    cardSubtitleText: {
        fontSize: 13,
        color: '#94A3B8',
        marginTop: 2,
    },
    multiCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 4,
    },
    multiCardRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    rowIcon: {
        marginRight: 15,
    },
    rowText: {
        flex: 1,
        fontSize: 16,
        fontWeight: '600',
        color: '#334155',
    },
    divider: {
        height: 1,
        backgroundColor: '#F1F5F9',
        marginLeft: 55,
    },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)',
        marginTop: 35,
        marginHorizontal: 20,
        paddingVertical: 18,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    logoutBtnText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '700',
    },
    footer: {
        alignItems: 'center',
        marginTop: 40,
        paddingBottom: 20,
    },
    versionText: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.6)',
        marginBottom: 8,
    },
    footerLinks: {
        flexDirection: 'row',
    },
    footerLinkText: {
        fontSize: 13,
        color: '#fff',
        fontWeight: '600',
        marginHorizontal: 12,
        opacity: 0.8,
    },
    bottomTab: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: Platform.OS === 'ios' ? 95 : 85,
        backgroundColor: '#fff',
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        paddingBottom: Platform.OS === 'ios' ? 40 : 30,
    },
    tabItem: {
        alignItems: 'center',
    },
    tabText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#94A3B8',
        marginTop: 5,
        letterSpacing: 0.5,
    }
});


