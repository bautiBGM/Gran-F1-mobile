import React, { useState, useEffect } from "react";
import { View, ScrollView } from "react-native";
import { TarjetaConstructor } from "./TarjetaConstructores";
import { useAuth } from "../context/AuthContext";
import { router } from "expo-router";
import { API_URL } from "../config/config";

export const ListaConstructores = () => {

const [constructores, setConstructores] = useState([]);

const { usuario } = useAuth();

const llamarApiConstructores = async () => {

    try {

    const response = await fetch(
        `http://${API_URL}:3000/app/constructores/`
    );

    const data = await response.json();

    setConstructores(data);

    } catch (error) {
    console.log(error);
    }
};

useEffect(() => {
    llamarApiConstructores();
}, []);

const buscarTeam = async () => {

    const response = await fetch(
    `http://${API_URL}:3000/app/equipo/${usuario.id}`)

    const data = await response.json();

    return data.equipo;
}

const agregarConstructor = async (constructorId) => {

    console.log("constructorId:", constructorId);

    const equipo = await buscarTeam();

    if(equipo.constructorId === constructorId){
    console.log("constructor ya agregado");
    return;
    }

    const response = await fetch(`http://${API_URL}:3000/app/equipo/${usuario.id}`,
    {
        method: "PUT",
        headers: {
        "Content-Type": "application/json"
        },
        body: JSON.stringify({
        constructorId: constructorId
        })
    }
    )
    router.back()
    return
}

return (
    <ScrollView>
    <View
        style={{
        alignItems: "center",
        paddingVertical: 20,
        }}
    >

        {constructores.map((constructor) => (

        <TarjetaConstructor
            key={constructor.constructorId}
            constructor={constructor}
            agregarConstructor={agregarConstructor}
            // eliminarConstructor={eliminarConstructor}
        />

        ))}

    </View>
    </ScrollView>
);
};