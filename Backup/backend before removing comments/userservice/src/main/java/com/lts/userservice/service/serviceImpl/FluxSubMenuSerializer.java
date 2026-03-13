package com.lts.userservice.service.serviceImpl;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.lts.userservice.domain.Role;
import com.lts.userservice.domain.SubMenu;

import reactor.core.publisher.Flux;

import java.io.IOException;
import java.util.List;

public class FluxSubMenuSerializer extends JsonSerializer<Flux<SubMenu>> {

    @Override
    public void serialize(Flux<SubMenu> flux, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
        jsonGenerator.writeStartArray(); // Start the JSON array
        flux.subscribe(subMenu -> {
            // Serialize each Role object as it's emitted from the Flux
            try {
				serializerProvider.defaultSerializeValue(subMenu, jsonGenerator);
			} catch (IOException e) {
				// TODO Auto-generated catch block
				e.printStackTrace();
			}
        });
        jsonGenerator.writeEndArray(); // End the JSON array
    }
}
