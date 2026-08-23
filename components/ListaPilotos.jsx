import React, { useState, useEffect } from "react";
import { View, ScrollView } from "react-native";
import { TarjetaPiloto } from "./TarjetaPiloto";
import {useAuth} from "../context/AuthContext"
import { router } from "expo-router";
import { API_URL } from "../config/config";
// import { imagenesPilotos } from "../../image/imagenesPilotos";

export const ListaPiloto = () => {
    const [pilotos, setPilotos] = useState([]);
    const {usuario} = useAuth()

    const llamarApiPilotos = async () => {
    try {
        const response = await fetch(`http://${API_URL}:3000/app/pilotos/`);

    const datosPiloto = await response.json(); 
    setPilotos(datosPiloto);

    } catch (error) {
        console.log(error);
    }
  };

  useEffect(() => {
    llamarApiPilotos();
  }, []);


  const buscarTeam = async() => {
    const response = await fetch(`http://${API_URL}:3000/app/equipo/${usuario.id}`)
    const data = await response.json()
    return data.equipo
  }


  const agregarPiloto = async(driverId) => {

    const equipo = await buscarTeam()
    

    if(
      equipo.pilot1Id === driverId ||
      equipo.pilot2Id === driverId
    )
    {
      console.log("piloto ya agregado")
      return
    }

    if(equipo.pilot1Id === null){
      await fetch(`http://${API_URL}:3000/app/equipo/${usuario.id}`, 
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            pilot1Id: driverId
          })
        }
      )
      
      
      router.back()
      return
    }
    if(equipo.pilot2Id === null){
      await fetch(`http://${API_URL}:3000/app/equipo/${usuario.id}`, 
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            pilot2Id: driverId
          })
        }
      )
      router.back()
      return
    }
  console.log("Equipo completo");

  }



  // const eliminarPiloto = async (driverId) => {

  //   const equipo = await buscarTeam()

  //   if(equipo.pilot1Id === driverId){
  //     await fetch(`http://${API_URL}:3000/app/equipo/${usuario.id}`, 
  //       {
  //         method: "PUT",
  //         headers: {
  //           "Content-Type": "application/json"
  //         },
  //         body: JSON.stringify({
  //           pilot1Id: null
  //         })
  //       }
  //     )
  //     return
  //   }
  //   if(equipo.pilot2Id === driverId){
  //     await fetch(`http://${API_URL}:3000/app/equipo/${usuario.id}`, 
  //       {
  //         method: "PUT",
  //         headers: {
  //           "Content-Type": "application/json"
  //         },
  //         body: JSON.stringify({
  //           pilot2Id: null
  //         })
  //       }
  //     )
  //     return
  //   }
  //   console.log("piloto no encontrado en el equipo")
  // }

  return (
    <ScrollView>
      <View
        style={{
          alignItems: "center",
          paddingVertical: 20,
        }}
      >
        {pilotos.map((piloto) => (
          <TarjetaPiloto
            key={piloto.pilotoId}
            piloto={piloto}
            agregarPiloto={agregarPiloto}
            // eliminarPiloto={eliminarPiloto}
            // imagen={imagenesPilotos[piloto.driverId]}
            
          />
          
        ))}
      </View>
    </ScrollView>
  );
};