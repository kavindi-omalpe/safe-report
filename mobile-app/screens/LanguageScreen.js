import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Alert,
    Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../services/LanguageContext';

const LANGUAGES = [
    { id: 'en', name: 'English', subName: 'English' },
    { id: 'si', name: 'Sinhala', subName: 'සිංහල' },
    { id: 'ta', name: 'Tamil', subName: 'தமிழ்' },
];

export default function LanguageScreen({ navigation }) {
    const { language, changeLanguage, t } = useLanguage();
    const [selectedLanguage, setSelectedLanguage] = useState(language);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredLanguages = LANGUAGES.filter(lang =>
        lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lang.subName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSave = async () => {
        await changeLanguage(selectedLanguage);
        Alert.alert(t('success'), t('lang_saved'), [
            { text: 'OK', onPress: () => navigation.goBack() }
        ]);
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('language_preferences')}</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Ionicons name="search-outline" size={20} color="rgba(255,255,255,0.8)" style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder={t('search_languages')}
                        placeholderTextColor="rgba(255,255,255,0.7)"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <View style={styles.listContainer}>
                    {filteredLanguages.map((lang) => (
                        <TouchableOpacity
                            key={lang.id}
                            style={styles.languageItem}
                            onPress={() => setSelectedLanguage(lang.id)}
                            activeOpacity={0.7}
                        >
                            <View style={styles.langInfo}>
                                <Text style={styles.langName}>{lang.name}</Text>
                                <Text style={styles.langSubName}>{lang.subName}</Text>
                            </View>
                            <View style={styles.radioButton}>
                                {selectedLanguage === lang.id ? (
                                    <View style={styles.radioSelected}>
                                        <View style={styles.radioInner} />
                                    </View>
                                ) : (
                                    <View style={styles.radioUnselected} />
                                )}
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>

            {/* Save Button */}
            <View style={styles.footer}>
                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                    <Text style={styles.saveButtonText}>{t('save_changes')}</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#3498DB',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: 'rgba(255,255,255,0.1)', // Translucent
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff', // White text
    },
    searchContainer: {
        padding: 16,
        backgroundColor: 'transparent',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)', // Translucent
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 48,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#fff', // White text
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 150,
    },
    listContainer: {
        gap: 12,
    },
    languageItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    langInfo: {
        flex: 1,
    },
    langName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    langSubName: {
        fontSize: 13,
        color: '#94A3B8',
        marginTop: 2,
    },
    radioButton: {
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioUnselected: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: '#CBD5E0',
    },
    radioSelected: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: '#2563EB',
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#2563EB',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 24,
        paddingBottom: Platform.OS === 'ios' ? 45 : 35,
        backgroundColor: 'transparent',
        alignItems: 'center', // Center content
    },
    saveButton: {
        backgroundColor: '#2563EB',
        width: '90%', // Set width
        height: 56,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center', // Center self
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
