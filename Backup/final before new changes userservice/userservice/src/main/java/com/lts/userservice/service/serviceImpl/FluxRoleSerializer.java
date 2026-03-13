package com.lts.userservice.service.serviceImpl;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.lts.userservice.UserServiceApplication;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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

	private final static Logger LOGGER = LoggerFactory.getLogger(UserServiceApplication.class);
	@Override
	public void serialize(Flux<Role> flux, JsonGenerator jsonGenerator, SerializerProvider serializerProvider)
			throws IOException {
		LOGGER.info("FluxRoleSerializer : serialize Started");
		jsonGenerator.writeStartArray();
		flux.subscribe(role -> {
			try {
				serializerProvider.defaultSerializeValue(role, jsonGenerator);
			} catch (IOException e) {
				e.printStackTrace();
			}
		});
		LOGGER.info("FluxRoleSerializer : serialize End");
		jsonGenerator.writeEndArray();
	}
}
