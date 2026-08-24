import React, { useState, useCallback } from 'react'
import { useFocusEffect } from "@react-navigation/native";
import { Alert, Modal, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { API_URL } from '../../config/config';
import { router } from 'expo-router';

export default function torneo(){
    const { usuario } = useAuth()

    // false = "Mis torneos" | true = "Disponibles"
    const [vistaDisponibles, setVistaDisponibles] = useState(false)

    const [misTorneos, setMisTorneos] = useState({ creados: [], participando: [] })
    const [torneosDisponibles, setTorneosDisponibles] = useState([])

    const [modalVisible, setModalVisible] = useState(false)
    const [name, setName] = useState('')
    const [maxJugadores, setMaxJugadores] = useState('')
    const [description, setDescription] = useState('')
    const [error, setError] = useState('')

    const buscarMisTorneos = async () => {
        if(!usuario) return
        try {
            const response = await fetch(`http://${API_URL}:3000/app/torneos/usuario/${usuario.id}`)
            const data = await response.json()
            if(data.success){
                setMisTorneos({ creados: data.creados, participando: data.participando })
            }
        } catch (error) {
            console.log(error)
        }
    }

    const buscarTorneosDisponibles = async () => {
        if(!usuario) return
        try {
            const response = await fetch(`http://${API_URL}:3000/app/torneos/`)
            const data = await response.json()

            const misIds = [
                ...misTorneos.creados.map(t => t.id),
                ...misTorneos.participando.map(t => t.id)
            ]

            setTorneosDisponibles((data.torneos || []).filter(t => !misIds.includes(t.id)))
        } catch (error) {
            console.log(error)
        }
    }

    useFocusEffect(
        useCallback(() => {
            if(usuario){
                buscarMisTorneos()
            }
        }, [usuario])
    )

    const cambiarVista = (esDisponibles) => {
        setVistaDisponibles(esDisponibles)
        if(esDisponibles){
            buscarTorneosDisponibles()
        }
    }

    const unirseATorneo = async (torneoId) => {
        try {
            const response = await fetch(`http://${API_URL}:3000/app/torneos/${torneoId}/participantes`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: usuario.id })
            })
            const data = await response.json()

            if(!data.success){
                Alert.alert("No se pudo unir", data.message)
                return
            }

            Alert.alert("¡Listo!", "Te uniste al torneo correctamente")
            await buscarMisTorneos()
            await buscarTorneosDisponibles()
        } catch (error) {
            console.log(error)
            Alert.alert("Error", "No se pudo conectar con el servidor")
        }
    }

    const crearTorneo = async () => {
        setError('')

        const maxJugadoresValue = maxJugadores === '' ? null : parseInt(maxJugadores, 10);

        if(!name || !description){
            setError("faltan datos")
            return
        }

        try {
            const response = await fetch(`http://${API_URL}:3000/app/torneos/${usuario.id}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    maxJugadores: maxJugadoresValue,
                    description
                })
            })
            const data = await response.json()

            if(!data.success){
                setError(data.message)
                return
            }

            setName('')
            setMaxJugadores('')
            setDescription('')
            setModalVisible(false)
            await buscarMisTorneos()
        } catch (error) {
            setError("no se pudo crear el torneo")
        }
    }

    return (
        <View style={styles.container}>
            <View style={styles.tituloContainer}>
                <Text style={styles.titulo}>Torneos</Text>
            </View>

            <View style={styles.switchContainer}>
                <Text style={[styles.switchLabel, !vistaDisponibles && styles.switchLabelActivo]}>Mis torneos</Text>
                <Switch
                    value={vistaDisponibles}
                    onValueChange={cambiarVista}
                    trackColor={{ false: "#333030", true: "#333030" }}
                    thumbColor={"#E10600"}
                />
                <Text style={[styles.switchLabel, vistaDisponibles && styles.switchLabelActivo]}>Disponibles</Text>
            </View>

            {!vistaDisponibles && (
                <TouchableOpacity style={styles.botonCrear} onPress={() => setModalVisible(true)}>
                    <Text style={styles.textoBoton}>Crear torneo</Text>
                </TouchableOpacity>
            )}

            <ScrollView style={{flex:1}} contentContainerStyle={{alignItems: "center", paddingBottom: 20}}>
                {!vistaDisponibles ? (
                    <>
                        <Text style={styles.subtitulo}>Creados por vos</Text>
                        {misTorneos.creados.length === 0 && (
                            <Text style={styles.textoVacio}>Todavía no creaste ningún torneo</Text>
                        )}
                        {misTorneos.creados.map((t) => (
                            <TouchableOpacity key={`creado-${t.id}`} style={styles.tarjeta} onPress={() => router.push({ pathname: "/torneoDetalle", params: { id: t.id } })}>
                                <Text style={styles.nombreTorneo}>{t.name}</Text>
                                <Text style={styles.descripcionTorneo}>{t.description}</Text>
                                <Text style={styles.detalleTorneo}>Máx. jugadores: {t.maxJugadores ?? "sin limite"}</Text>
                            </TouchableOpacity>
                        ))}

                        <Text style={styles.subtitulo}>En los que participás</Text>
                        {misTorneos.participando.filter(t => !misTorneos.creados.some(c => c.id === t.id)).length === 0 && (
                            <Text style={styles.textoVacio}>Todavía no te uniste a ningún torneo</Text>
                        )}
                        {misTorneos.participando.filter(t => !misTorneos.creados.some(c => c.id === t.id)).map((t) => (
                            <TouchableOpacity key={`participo-${t.id}`} style={styles.tarjeta} onPress={() => router.push({ pathname: "/torneoDetalle", params: { id: t.id } })}>
                                <Text style={styles.nombreTorneo}>{t.name}</Text>
                                <Text style={styles.descripcionTorneo}>{t.description}</Text>
                                <Text style={styles.detalleTorneo}>Puntos: {t.Participantes?.points ?? 0}</Text>
                            </TouchableOpacity>
                        ))}
                    </>
                ) : (
                    <>
                        {torneosDisponibles.length === 0 && (
                            <Text style={styles.textoVacio}>No hay torneos disponibles por ahora</Text>
                        )}
                        {torneosDisponibles.map((t) => (
                            <View key={t.id} style={styles.tarjeta}>
                                <Text style={styles.nombreTorneo}>{t.name}</Text>
                                <Text style={styles.descripcionTorneo}>{t.description}</Text>
                                <Text style={styles.detalleTorneo}>Máx. jugadores: {t.maxJugadores ?? "sin limite"}</Text>
                                <TouchableOpacity style={styles.botonUnirse} onPress={() => unirseATorneo(t.id)}>
                                    <Text style={styles.textoBoton}>Unirme</Text>
                                </TouchableOpacity>
                            </View>
                        ))}
                    </>
                )}
            </ScrollView>

            <Modal visible={modalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalFondo}>
                    <View style={styles.modalContenido}>
                        <Text style={styles.titulo}>Nuevo torneo</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Nombre"
                            placeholderTextColor={"#888"}
                            value={name}
                            onChangeText={setName}
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Máximo de jugadores"
                            placeholderTextColor={"#888"}
                            value={maxJugadores}
                            onChangeText={setMaxJugadores}
                            keyboardType="numeric"
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Descripción"
                            placeholderTextColor={"#888"}
                            value={description}
                            onChangeText={setDescription}
                        />

                        {error && <Text style={styles.ErrorText}>{error}</Text>}

                        <TouchableOpacity style={styles.botonCrear} onPress={crearTorneo}>
                            <Text style={styles.textoBoton}>Crear</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.botonCancelar} onPress={() => setModalVisible(false)}>
                            <Text style={styles.textoBoton}>Cancelar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#1A1A1A",
        paddingTop: 30,
    },
    tituloContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        width: "100%",
        paddingHorizontal: 20,
    },
    titulo: {
        color: "#FFFFFF",
        fontSize: 30,
        fontWeight: "bold",
        marginBottom: 5,
    },
    subtitulo: {
        color: "#AAAAAA",
        fontSize: 16,
        alignSelf: "flex-start",
        marginLeft: "7%",
        marginTop: 15,
        marginBottom: 10,
        textTransform: "uppercase",
    },
    textoVacio: {
        color: "#888888",
        fontSize: 14,
        marginBottom: 10,
    },
    switchContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 15,
        marginBottom: 15,
        gap: 10,
    },
    switchLabel: {
        color: "#888888",
        fontSize: 14,
        fontWeight: "600",
    },
    switchLabelActivo: {
        color: "#FFFFFF",
    },
    tarjeta: {
        width: "90%",
        backgroundColor: "#262626",
        borderRadius: 12,
        padding: 15,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#333030",
    },
    nombreTorneo: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 4,
    },
    descripcionTorneo: {
        color: "#AAAAAA",
        fontSize: 14,
        marginBottom: 6,
    },
    detalleTorneo: {
        color: "#888888",
        fontSize: 13,
        marginBottom: 8,
    },
    botonCrear: {
        backgroundColor: "#E10600",
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: "center",
        width: "90%",
        alignSelf: "center",
        marginBottom: 15,
    },
    botonUnirse: {
        backgroundColor: "#2563EB",
        borderRadius: 10,
        paddingVertical: 10,
        alignItems: "center",
    },
    botonCancelar: {
        backgroundColor: "#333030",
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: "center",
        width: "90%",
        alignSelf: "center",
        marginTop: 10,
    },
    textoBoton: {
        color: "#FFFFFF",
        fontWeight: "bold",
        fontSize: 16,
        textTransform: "uppercase",
    },
    input: {
        width: "100%",
        height: 55,
        borderWidth: 2,
        borderColor: "#E10600",
        borderRadius: 12,
        paddingHorizontal: 15,
        backgroundColor: "#1A1A1A",
        color: "#FFFFFF",
        marginBottom: 18,
        fontSize: 16,
    },
    ErrorText: {
        color: "#FFFFFF",
        fontSize: 16,
        textTransform: "uppercase",
        alignSelf: "flex-start",
        marginBottom: 10,
    },
    modalFondo: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.6)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContenido: {
        width: "85%",
        backgroundColor: "#1A1A1A",
        borderRadius: 16,
        padding: 20,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#333030",
    },
});