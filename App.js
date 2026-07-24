import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ImageBackground, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from 'react-native';

export default function App() {
  const [city, setCity] = useState('Milano');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [inputCity, setInputCity] = useState('');

  //genera un'immagine aesthetic in alta risoluzione che cambia ogni 5 secondi
  const [bgUrl, setBgUrl] = useState('https://picsum.photos/id/1015/1080/1920');

  useEffect(() => {
    const interval = setInterval(() => {
      //generiamo un ID casuale tra le foto HD di Lorem Picsum (10 al 1000)
      const randomId = Math.floor(Math.random() * 80) + 10;
      setBgUrl(`https://picsum.photos/id/${randomId}/1080/1920`);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const fetchWeather = async (cityName) => {
    setLoading(true);
    try {
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1&language=it&format=json`);
      const geoData = await geoRes.json();

      if (geoData.results && geoData.results.length > 0) {
        const { latitude, longitude, name, country } = geoData.results[0];
        
        const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
        const weatherData = await weatherRes.json();

        setWeather({
          temp: Math.round(weatherData.current_weather.temperature),
          windspeed: weatherData.current_weather.windspeed,
          code: weatherData.current_weather.weathercode,
          cityName: `${name}, ${country}`
        });
      } else {
        alert('Città non trovata!');
      }
    } catch (error) {
      console.error(error);
      alert('Errore nel recupero dei dati meteo.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(city);
  }, []);

  const handleSearch = () => {
    if (inputCity.trim() !== '') {
      setCity(inputCity);
      fetchWeather(inputCity);
      setInputCity('');
    }
  };

  return (
    <ImageBackground 
      source={{ uri: bgUrl }} 
      style={styles.background} 
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.container}
        >
          {/* Header con Input di ricerca */}
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.input}
              placeholder="Cerca una città..."
              placeholderTextColor="#ddd"
              value={inputCity}
              onChangeText={setInputCity}
              onSubmitEditing={handleSearch}
            />
            <TouchableOpacity style={styles.button} onPress={handleSearch}>
              <Text style={styles.buttonText}>Cerca</Text>
            </TouchableOpacity>
          </View>

          {/* Dati Meteo */}
          {loading ? (
            <ActivityIndicator size="large" color="#ffffff" style={{ marginTop: 40 }} />
          ) : weather ? (
            <View style={styles.weatherCard}>
              <Text style={styles.cityName}>{weather.cityName}</Text>
              <Text style={styles.temp}>{weather.temp}°</Text>
              <Text style={styles.subtitle}>Meteo Attuale</Text>
              
              <View style={styles.infoRow}>
                <View style={styles.infoBox}>
                  <Text style={styles.infoLabel}>Vento</Text>
                  <Text style={styles.infoValue}>{weather.windspeed} km/h</Text>
                </View>
              </View>
            </View>
          ) : null}
        </KeyboardAvoidingView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)', //sfondo semitrasparente scuro per far risaltare il testo
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 40,
  },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 15,
    paddingHorizontal: 18,
    paddingVertical: 12,
    color: '#fff',
    fontSize: 16,
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  button: {
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  weatherCard: {
    alignItems: 'center',
    marginTop: 20,
  },
  cityName: {
    fontSize: 28,
    fontWeight: '300',
    color: '#ffffff',
    letterSpacing: 1,
    textAlign: 'center',
  },
  temp: {
    fontSize: 90,
    fontWeight: '200',
    color: '#ffffff',
    marginVertical: 10,
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.8)',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 30,
  },
  infoRow: {
    flexDirection: 'row',
    marginTop: 20,
  },
  infoBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  infoLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    textTransform: 'uppercase',
  },
  infoValue: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 5,
  },
});