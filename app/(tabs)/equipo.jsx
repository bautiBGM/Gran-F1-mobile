import React, { useEffect, useState, useCallback } from 'react'
import { useFocusEffect } from "@react-navigation/native";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import  TarjetaPilotoEquipo  from '../../components/TarjetaPilotoEquipo'
import  TarjetaConstructorEquipo  from '../../components/TarjetaConstructorEquipo'
import { API_URL } from '../../config/config';

import { router } from 'expo-router';


export default function equipo(){
    const { usuario } = useAuth()

    const [equipo, setEquipo] = useState(null)

    const buscarTeam = async () => {

    if(!usuario) return
    const response = await fetch(`http://${API_URL}:3000/app/equipo/${usuario.id}`)
    const data = await response.json()

setEquipo(data.equipo);
}

//Se ejecuta cada vez que la pantalla recibe el foco.
useFocusEffect(
    useCallback(() => {
        if(usuario){
            buscarTeam()
        }
    }, [usuario])
)


const eliminarPiloto = async (driverId) => {

    if(equipo.pilot1Id === driverId){
    await fetch(`http://${API_URL}:3000/app/equipo/${usuario.id}`, 
        {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            pilot1Id: null
        })
        }
    )
    await buscarTeam()
    return
    }
    if(equipo.pilot2Id === driverId){
    await fetch(`http://${API_URL}:3000/app/equipo/${usuario.id}`, 
        {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            pilot2Id: null
        })
        }
    )
    await buscarTeam()
    return
    }
    console.log("piloto no encontrado en el equipo")
}

const eliminarConstructor = async (constructorId) => {

    
    if(equipo.constructorId === constructorId){

    await fetch(
        `http://${API_URL}:3000/app/equipo/${usuario.id}`,
        {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            constructorId: null
        })
        }
    )
    await buscarTeam()
    return
    }

    console.log("constructor no encontrado");
}

const elegirPiloto = () => {
    router.push("/seleccionPiloto")
}

const elegirConstructor = () => {
    router.push("/seleccionConstructor")
}



return(
    <View style={styles.container}>
        <View style={styles.tituloContainer}>
            <Text style={styles.titulo}>Tu equipo</Text>

            <Text style={styles.presupuesto}>Presupuesto: {equipo?.budget}</Text>
        </View>
        <Text style={styles.subtitulo}>Gestiona tus pilotos y constructor</Text>
        
        <View style={styles.botonesContainer}>
            <TouchableOpacity style={styles.botonPiloto} onPress={elegirPiloto}>
                <Text style={styles.textoBoton}>Pilotos</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.botonConstructor} onPress={elegirConstructor}>
                <Text style={styles.textoBoton}>Constructor</Text>
            </TouchableOpacity>
        </View>

        <ScrollView style={{flex:1}} contentContainerStyle={{alignItems: "center",paddingBottom: 20}}>
        {equipo?.pilot1 && (
            <TarjetaPilotoEquipo
                piloto={equipo.pilot1}
                eliminarPiloto={eliminarPiloto}
            />
        )}

        {equipo?.pilot2 && (
            <TarjetaPilotoEquipo
                piloto={equipo.pilot2}
                eliminarPiloto={eliminarPiloto}
            />
        )}
        {equipo?.team &&(
            <TarjetaConstructorEquipo 
                equipo={equipo.team}
                eliminarConstructor={eliminarConstructor}
            />
        )}
        </ScrollView>
    </View>
)
}


const styles = StyleSheet.create({
container: {
  flex: 1,
  backgroundColor: "#1A1A1A",
  paddingTop: 30,
},

titulo: {
  color: "#FFFFFF",
  fontSize: 30,
  fontWeight: "bold",
  marginBottom: 5,
  marginLeft: 20,
},

subtitulo: {
  color: "#AAAAAA",
  fontSize: 16,
  marginLeft: 20,
  marginBottom: 20,
},

input: {
    width: "90%",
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

// button: {
//     backgroundColor: "#E10600",
//     borderRadius: 12,
//     paddingVertical: 14,
//     paddingHorizontal: 40,
//     marginTop: 25,
//     width: "65%",
//     paddingVertical: 10,
// },
textoBoton: {
    color: "white",
    fontWeight: "bold",
    fontSize: 18,
},
    ErrorText: {
    color: "#FFFFFF",
    fontWeight: "",
    fontSize: 18,
    textTransform: "uppercase",
    alignSelf: "flex-start",
    marginLeft: "7%",
},
botonSeleccionar: {
    backgroundColor: "#E10600",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginTop: 15,
    width: "65%",
    alignItems: "center",
},

textoBoton: {
    color: "white",
    fontWeight: "bold",
    fontSize: 18,
    textTransform: "uppercase",
},
botonesContainer: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginBottom: 20,
    paddingHorizontal: 15,
},

botonPiloto: {
    backgroundColor: "#2563EB", // azul
    borderRadius: 10,
    paddingVertical: 12,
    width: "45%",
    alignItems: "center",
},

botonConstructor: {
    backgroundColor: "#F59E0B", // naranja/dorado
    borderRadius: 10,
    paddingVertical: 12,
    width: "45%",
    alignItems: "center",
},

textoBoton: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 18,
    textTransform: "uppercase",
},
tituloContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 20,
},

presupuesto: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
},
});