package com.example.configuration

import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.plugins.cors.routing.*


fun Application.configureCORS() {
    install(CORS) {
        allowMethod(HttpMethod.Post)
        allowMethod(HttpMethod.Get)
        allowMethod(HttpMethod.Options)
        allowMethod(HttpMethod.Put)
        allowMethod(HttpMethod.Patch)
        allowMethod(HttpMethod.Delete)
        allowHeader(HttpHeaders.ContentType)
        allowHeader(HttpHeaders.Authorization)
        allowCredentials = true
        allowHost("localhost:5173", schemes = listOf("http", "https"))
        allowHost("localhost:8080", schemes = listOf("http", "https"))
        allowHost("192.168.1.100:8080", schemes = listOf("http"))
        allowHost("192.168.1.11:8080", schemes = listOf("http"))
    }
}