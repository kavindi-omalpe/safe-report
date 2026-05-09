import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import axios from 'axios';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../services/LanguageContext';
import { API_URL } from '../config';

export default function RegisterScreen({ navigation }) {
    const { t } = useLanguage();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isChecked, setIsChecked] = useState(false);

    const handleRegister = async () => {
        if (!name || !email || !phone || !password) return Alert.alert('Error', 'Please fill all fields');
        if (!isChecked) return Alert.alert('Error', 'Please accept the terms and conditions');

        setLoading(true);
        try {
            const { data } = await axios.post(`${API_URL}/auth/register`, {
                name,
                email,
                phone,
                password,
                role: 'User'
            });

            if (data.token) {
                await AsyncStorage.setItem('userToken', data.token);
                await AsyncStorage.setItem('userData', JSON.stringify(data.user));
                navigation.replace('Dashboard');
            }
        } catch (error) {
            Alert.alert('Error', error.response?.data?.error || 'Registration Failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>

                    <View style={styles.topSection}>
                        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                            <Ionicons name="arrow-back" size={24} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.title}>{t('join_safe_report')}</Text>
                        <Text style={styles.subtitle}>{t('signup_subtitle')}</Text>
                    </View>

                    <View style={styles.bottomCard}>
                        <Text style={styles.label}>{t('full_name')}</Text>
                        <TextInput style={styles.input} placeholder="John Doe" placeholderTextColor="#A0AEC0" value={name} onChangeText={setName} />

                        <Text style={styles.label}>{t('email')}</Text>
                        <TextInput style={styles.input} placeholder="example@gmail.com" placeholderTextColor="#A0AEC0" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />

                        <Text style={styles.label}>{t('phone_number')}</Text>
                        <TextInput style={styles.input} placeholder="+1 (555) 000-0000" placeholderTextColor="#A0AEC0" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />

                        <Text style={styles.label}>{t('password')}</Text>
                        <TextInput style={styles.input} placeholder="Create a strong password" placeholderTextColor="#A0AEC0" secureTextEntry value={password} onChangeText={setPassword} />

                        <View style={styles.checkboxContainer}>
                            <TouchableOpacity style={styles.checkbox} onPress={() => setIsChecked(!isChecked)}>
                                {isChecked && <Ionicons name="checkmark" size={16} color="#fff" />}
                            </TouchableOpacity>
                            <Text style={styles.checkboxText}>
                                {t('i_agree')} <Text style={styles.linkTextBold}>{t('terms_service')}</Text> {t('and')} <Text style={styles.linkTextBold}>{t('privacy_policy')}</Text>.
                            </Text>
                        </View>

                        <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
                            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t('sign_up')}</Text>}
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.link} onPress={() => navigation.goBack()}>
                            <Text style={styles.linkText}>{t('already_account')} <Text style={styles.linkTextBold}>{t('log_in')}</Text></Text>
                        </TouchableOpacity>

                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#1E90FF' },
    topSection: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 40 },
    backButton: { marginBottom: 20 },
    title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
    subtitle: { fontSize: 14, color: '#E2E8F0', lineHeight: 20 },
    bottomCard: { flex: 1, backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 24, paddingTop: 32, paddingBottom: 40 },
    label: { fontSize: 14, fontWeight: '600', color: '#4A5568', marginBottom: 8 },
    input: { backgroundColor: '#F7FAFC', borderWidth: 1, borderColor: '#E2E8F0', padding: 16, borderRadius: 12, marginBottom: 16, fontSize: 16, color: '#1A202C' },
    checkboxContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 24, paddingRight: 20 },
    checkbox: { width: 20, height: 20, borderRadius: 4, borderWidth: 1, borderColor: '#1E90FF', backgroundColor: '#1E90FF', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
    checkboxText: { fontSize: 13, color: '#718096', lineHeight: 20 },
    button: { backgroundColor: '#1E90FF', padding: 16, borderRadius: 12, alignItems: 'center', shadowColor: '#1E90FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
    buttonText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' },
    link: { marginTop: 24, alignItems: 'center' },
    linkText: { color: '#718096', fontSize: 14 },
    linkTextBold: { color: '#1E90FF', fontWeight: 'bold' },
    divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 24 },
    line: { flex: 1, height: 1, backgroundColor: '#E2E8F0' },
    orText: { marginHorizontal: 16, color: '#A0AEC0', fontSize: 14 },
    googleButton: { flexDirection: 'row', backgroundColor: '#fff', borderWidth: 1, borderColor: '#E2E8F0', padding: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    googleButtonText: { color: '#4A5568', fontSize: 16, fontWeight: '600' }
});
