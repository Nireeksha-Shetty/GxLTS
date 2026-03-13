package com.lts.userservice.service.serviceImpl;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.core.exc.StreamWriteException;
import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.databind.deser.std.StdDeserializer;
import com.fasterxml.jackson.databind.ser.std.StdSerializer;
import com.lts.userservice.domain.Role;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import com.fasterxml.jackson.core.type.TypeReference;
//public class FluxRoleSerializer extends JsonSerializer<Flux<Role>> {
//    @Override
//    public void serialize(Flux<Role> flux, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
//        // Convert Flux<Role> to a List<Role> or any other representation you want
//        Flux<Role> serializedFlux = flux.flatMap(role -> Mono.just(role));
//
//        // Serialize the Flux<Role> directly without blocking
//        ObjectMapper objectMapper = new ObjectMapper();
//        objectMapper.writeValue(jsonGenerator, serializedFlux.collectList()); // This line blocks to collect the list
//    }
//}

//public class FluxRoleSerializer extends JsonSerializer<Flux<Role>> {
//
//    @Override
//    public void serialize(Flux<Role> flux, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
//        jsonGenerator.writeStartArray(); // Start the JSON array
//        flux.subscribe(role -> {
//            // Serialize each Role object as it's emitted from the Flux
//            try {
//				serializerProvider.defaultSerializeValue(role, jsonGenerator);
//			} catch (IOException e) {
//				// TODO Auto-generated catch block
//				e.printStackTrace();
//			}
//        });
//        jsonGenerator.writeEndArray(); // End the JSON array
//    }
//}

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.lts.userservice.domain.Role;
import reactor.core.publisher.Flux;

import java.io.IOException;
import java.util.List;

public class FluxRoleSerializer extends JsonSerializer<Flux<Role>> {

    @Override
    public void serialize(Flux<Role> flux, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
        jsonGenerator.writeStartArray(); // Start the JSON array
        flux.subscribe(role -> {
            // Serialize each Role object as it's emitted from the Flux
            try {
				serializerProvider.defaultSerializeValue(role, jsonGenerator);
			} catch (IOException e) {
				// TODO Auto-generated catch block
				e.printStackTrace();
			}
        });
        jsonGenerator.writeEndArray(); // End the JSON array
    }
}

//public class FluxRoleSerializer extends JsonSerializer<Flux<Role>> {
//    @Override
//    public void serialize(Flux<Role> flux, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
//        jsonGenerator.writeStartArray();
//
//        // Use a Flux-based serialization approach
//        Flux<Object> serializedFlux = flux
//            .map(role -> {
//                // Serialize each role to a Map or other non-blocking representation
//                Map<String, Object> roleMap = new HashMap<>();
//                roleMap.put("id", role.getId()); // Replace with actual role properties
//                // Add other role properties as needed
//                return roleMap;
//            });
//
//        // Use Jackson's Flux serialization to write the elements to the JSON generator
//        jsonGenerator.writeObject(serializedFlux);
//
//        jsonGenerator.writeEndArray();
//    }
//}

//import com.fasterxml.jackson.core.JsonGenerator;
//import com.fasterxml.jackson.databind.JsonSerializer;
//import com.fasterxml.jackson.databind.SerializerProvider;
//import com.lts.userservice.domain.Role;
//import reactor.core.publisher.Flux;
//
//import java.io.IOException;
//
//public class FluxRoleSerializer extends JsonSerializer<Flux<Role>> {
//    @Override
//    public void serialize(Flux<Role> flux, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
//        // Serialize the Flux<Role> directly without blocking
//        jsonGenerator.writeStartArray();
//        flux.subscribe(
//            role -> {
//                // Serialize each role
//                try {
//					jsonGenerator.writeObject(role);
//				} catch (IOException e) {
//					// TODO Auto-generated catch block
//					e.printStackTrace();
//				}
//            },
//            error -> {
//                // Handle errors if needed
//            },
//            () -> {
//                // Complete the array
//                try {
//					jsonGenerator.writeEndArray();
//				} catch (IOException e) {
//					// TODO Auto-generated catch block
//					e.printStackTrace();
//				}
//            }
//        );
//    }
//}