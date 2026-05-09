import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform, ActivityIndicator, ScrollView, Linking } from 'react-native';
import axios from 'axios';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../services/LanguageContext';
import { API_URL } from '../config';

export default function LoginScreen({ navigation }) {
    const { t } = useLanguage();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) return Alert.alert('Error', 'Please enter email and password');
        setLoading(true);
        try {
            const { data } = await axios.post(`${API_URL}/auth/login`, {
                email: email.trim(),
                password
            });

            if (data.token) {
                const adminRoles = ['Admin', 'Police', 'Ambulance', 'Fire'];
                if (adminRoles.includes(data.user.role)) {
                    const adminDashboardUrl = 'http://192.168.8.178:5173';
                    Alert.alert(
                        '👮 Admin Access Detected',
                        'You are logged in as an Admin.\n\nOpening the Admin Dashboard in your browser...',
                        [
                            {
                                text: 'Open Dashboard',
                                onPress: () => Linking.openURL(adminDashboardUrl)
                            },
                            { text: 'Cancel', style: 'cancel' }
                        ]
                    );
                    return;
                }
                await AsyncStorage.setItem('userToken', data.token);
                await AsyncStorage.setItem('userData', JSON.stringify(data.user));
                navigation.replace('Dashboard');
            }
        } catch (error) {
            Alert.alert('Error', error.response?.data?.error || 'Login Failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
                    {/* Top Blue Section */}
                    <View style={styles.topSection}>
                        <View style={styles.logoContainer}>
                            <View style={styles.logoCircle}>
                                <Ionicons name="shield-checkmark" size={40} color="#1E90FF" />
                            </View>
                        </View>
                        <Text style={styles.title}>{t('safe_report')}</Text>
                        <Text style={styles.subtitle}>{t('accident_system')}</Text>
                    </View>

                    {/* Bottom White Card */}
                    <View style={styles.bottomCard}>
                        <Text style={styles.welcomeText}>{t('welcome')}</Text>

                        <Text style={styles.label}>{t('email')}</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="example@gmail.com"
                            placeholderTextColor="#A0AEC0"
                            autoCapitalize="none"
                            keyboardType="email-address"
                            value={email}
                            onChangeText={setEmail}
                        />

                        <Text style={styles.label}>{t('password')}</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="************"
                            placeholderTextColor="#A0AEC0"
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                        />

                        <TouchableOpacity style={styles.forgotPassword}>
                            <Text style={styles.forgotPasswordText}>{t('forgot_password')}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
                            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t('sign_in')}</Text>}
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('Register')}>
                            <Text style={styles.linkText}>{t('no_account')} <Text style={styles.linkTextBold}>{t('register_here')}</Text></Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1E90FF', // Figma Blue Color
    },
    topSection: {
        paddingTop: 60,
        paddingBottom: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoContainer: {
        marginBottom: 16,
    },
    logoCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 12,
        color: '#E2E8F0',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    bottomCard: {
        flex: 1,
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingHorizontal: 24,
        paddingTop: 40,
        paddingBottom: 40,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    welcomeText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1A202C',
        textAlign: 'center',
        marginBottom: 30,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#4A5568',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#F7FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
        fontSize: 16,
        color: '#1A202C',
    },
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: 24,
    },
    forgotPasswordText: {
        color: '#1E90FF',
        fontSize: 14,
        fontWeight: '600',
    },
    button: {
        backgroundColor: '#1E90FF',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#1E90FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    buttonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    link: {
        marginTop: 24,
        alignItems: 'center',
    },
    linkText: {
        color: '#718096',
        fontSize: 14,
    },
    linkTextBold: {
        color: '#1E90FF',
        fontWeight: 'bold',
    }
});
