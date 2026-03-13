package com.lts.userservice.service.serviceImpl;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.lts.userservice.UserServiceApplication;
import com.lts.userservice.domain.Role;
import com.lts.userservice.domain.SubMenu;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import reactor.core.publisher.Flux;

import java.io.IOException;
import java.util.List;

public class FluxSubMenuSerializer extends JsonSerializer<Flux<SubMenu>> {

    private final static Logger LOGGER = LoggerFactory.getLogger(UserServiceApplication.class);
    @Override
    public void serialize(Flux<SubMenu> flux, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
//        LOGGER.info("FluxSubMenuSerializer : serialize Started");
        jsonGenerator.writeStartArray(); 
        flux.subscribe(subMenu -> {
            try {
				serializerProvider.defaultSerializeValue(subMenu, jsonGenerator);
			} catch (IOException e) {
				e.printStackTrace();
			}
        });
//        LOGGER.info("FluxSubMenuDeserializer : serialize End");
        jsonGenerator.writeEndArray(); 
    }
}
