import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import {API_URL} from "../config/config.js"

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({children}){

    const [usuario,setUser] = useState(null)
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(true)

    const router = useRouter()

    useEffect(() => {

        const cargarSesion = async () => {
            const storage = await AsyncStorage.getItem("usuario")
            if(storage){
                setUser(JSON.parse(storage))
                
            }
            setLoading(false)

            console.log("storage: ", storage);
            
        }

        cargarSesion()

    }, [])
    

    const login = async (mail, password) => {
        // primera validacion 
    if(!mail || !password){
        setError("faltan datos")
        return
        }

        const response = await fetch(`http://${API_URL}:3000/app/usuarios/login`, 
            {
            method: "POST",
            // le avisa al backend que el body es json
            headers: {
                "Content-Type": "application/json"
                },
            // datos enviados al backend convirtiendolos a json 
            body: JSON.stringify({
            mail,
            password
                })
            })
            const data = await response.json()

            
            
            
            //segunda validacion, el usuario no esta logeado
        if(!data.success){
            setError(data.message)
            return
        }

        // para mantener la persistencia del login del usuario hasta que quiera desloguearse
        try {
            await AsyncStorage.setItem("usuario", JSON.stringify(data.usuario))
            
        } catch (error) {
            console.log("error ", error);
            
        }

        //seteamos los datos que devuelve el response.json
        setUser(data.usuario)
        
        setError('')
        //dirigimos al usuario a la vista del home
        router.replace("/(tabs)/home")
    }

    const register = async (email, password, usuario) => {

        

        if(!email || !password || !usuario){
            setError("faltan datos")
        return
        }

        const response = await fetch(`http://${API_URL}:3000/app/usuarios/register`, 
            {
            method: "POST",
            // le avisa al backend que el body es json
            headers: {
                "Content-Type": "application/json"
                },
            // datos enviados al backend convirtiendolos a json 
            body: JSON.stringify({
            mail: email,
            password: password,
            name: usuario
                })
            })
        const data = await response.json()

        

        try {
            await AsyncStorage.setItem("usuario", JSON.stringify(data.usuario))
            
        } catch (error) {
            console.log("error ", error);
            
        }

        //seteamos los datos que devuelve el response.json
        setUser(data.usuario)
        
        setError('')
        //dirigimos al usuario a la vista del home
        router.replace("/(tabs)/home")

    }

    const cambiarProfilePic = async (uri) => {

        const userModificado = {...usuario, profile_pic: uri}

        await AsyncStorage.setItem("usuario",JSON.stringify(userModificado))
        setUser(userModificado)

            const response = await fetch(`http://${API_URL}:3000/app/usuarios/${usuario.id}`, 
            {
            method: "PUT",
            // le avisa al backend que el body es json
            headers: {
                "Content-Type": "application/json"
                },
            // datos enviados al backend convirtiendolos a json 
            body: JSON.stringify({
                profile_pic: uri
                })
            })
        
    }

    const logout = () => {
        setUser(null)
        AsyncStorage.removeItem("usuario")
        router.replace("/(auth)/login")
    }

    const confirmarEliminarCuenta = () => {

    Alert.alert("¿Estás seguro de que deseas eliminar tu cuenta?","Esta acción no se puede deshacer.",[
            {
                text: "Eliminar",
                onPress:() => eliminarCuenta()
            },{
                text: "Cancelar",
            }
        ]
    )
}

    const eliminarCuenta = async () => {

    const response = await fetch(
        `http://${API_URL}:3000/app/usuarios/${usuario.id}`,
        {
            method: "DELETE"
        })
        
        const data = await response.json()

        logout()
    }


    return(
        <AuthContext.Provider value={{usuario, login, register, logout, error, loading, cambiarProfilePic, confirmarEliminarCuenta}}>
            {children}
        </AuthContext.Provider>
    )
}
