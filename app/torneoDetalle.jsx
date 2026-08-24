import React, { useState, useCallback } from 'react'
import { useFocusEffect } from "@react-navigation/native";
import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config/config';

export default function torneoDetalle(){
    const { id } = useLocalSearchParams()
    const { usuario } = useAuth()

    const [torneo, setTorneo] = useState(null)
    const [cargando, setCargando] = useState(true)

    const buscarDetalle = async () => {
        try {
            const response = await fetch(`http://${API_URL}:3000/app/torneos/${id}/participantes`)
            const data = await response.json()
            if(data.success){
                setTorneo(data.participantes)
            }
        } catch (error) {
            console.log(error)
        } finally {
            setCargando(false)
        }
    }

    useFocusEffect(
        useCallback(() => {
            if(id){
                setCargando(true)
                buscarDetalle()
            }
        }, [id])
    )

    if(cargando){
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#E10600" style={{marginTop: 40}} />
            </View>
        )
    }

    const participantes = torneo?.participantes || []
    const ordenados = [...participantes].sort(
        (a, b) => (b.Participantes?.points ?? 0) - (a.Participantes?.points ?? 0)
    )

    return (
        <View style={styles.container}>
            <Text style={styles.titulo}>{torneo?.name}</Text>
            <Text style={styles.descripcion}>{torneo?.description}</Text>
            <Text style={styles.detalle}>Creado por: {torneo?.creador?.name}</Text>

            <Text style={styles.detalle}>Máx. jugadores: {torneo?.maxJugadores ?? "sin limite"}</Text>
            <Text style={styles.subtitulo}>Tabla de posiciones</Text>

            <ScrollView style={{flex:1, width: "100%"}} contentContainerStyle={{alignItems: "center", paddingBottom: 20}}>
                {ordenados.length === 0 && (
                    <Text style={styles.textoVacio}>Todavía no hay participantes</Text>
                )}
                {ordenados.map((p, index) => (
                    <View
                        key={p.id}
                        style={[
                            styles.filaParticipante,
                            p.id === usuario?.id && styles.filaParticipanteYo
                        ]}
                    >
                        <Text style={styles.posicion}>{index + 1}</Text>
                        <Text style={styles.nombreParticipante}>{p.name}</Text>
                        <Text style={styles.puntos}>{p.Participantes?.points ?? 0} pts</Text>
                    </View>
                ))}
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#1A1A1A",
        paddingTop: 70,
        paddingHorizontal: 20,
    },
    titulo: {
        color: "#FFFFFF",
        fontSize: 26,
        fontWeight: "bold",
        marginBottom: 8,
    },
    descripcion: {
        color: "#AAAAAA",
        fontSize: 15,
        marginBottom: 8,
    },
    detalle: {
        color: "#888888",
        fontSize: 13,
        marginBottom: 25,
    },
    subtitulo: {
        color: "#AAAAAA",
        fontSize: 16,
        textTransform: "uppercase",
        marginBottom: 10,
    },
    textoVacio: {
        color: "#888888",
        fontSize: 14,
        marginTop: 10,
    },
    filaParticipante: {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#262626",
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 15,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: "#333030",
    },
    filaParticipanteYo: {
        borderColor: "#E10600",
    },
    posicion: {
        color: "#888888",
        fontSize: 16,
        fontWeight: "bold",
        width: 30,
    },
    nombreParticipante: {
        color: "#FFFFFF",
        fontSize: 16,
        flex: 1,
    },
    puntos: {
        color: "#E10600",
        fontSize: 16,
        fontWeight: "bold",
    },
});