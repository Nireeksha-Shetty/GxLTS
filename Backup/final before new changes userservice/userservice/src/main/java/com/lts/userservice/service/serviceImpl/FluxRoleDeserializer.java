package com.lts.userservice.service.serviceImpl;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.deser.std.StdDeserializer;
import com.lts.userservice.UserServiceApplication;
import com.lts.userservice.domain.Role;
import com.lts.userservice.modal.RoleVO;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import reactor.core.publisher.Flux;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

public class FluxRoleDeserializer extends JsonDeserializer<Flux<Role>> {

    private final static Logger LOGGER = LoggerFactory.getLogger(UserServiceApplication.class);
    @Override
    public Flux<Role> deserialize(JsonParser jsonParser, DeserializationContext deserializationContext) throws IOException {
        LOGGER.info("FluxRoleDeserializer : deserialize Started");
        ObjectMapper objectMapper = new ObjectMapper();
        List<Role> roleList = objectMapper.readValue(jsonParser, new TypeReference<List<Role>>() {});
        LOGGER.info("Deserialized List : " + roleList);
        return Flux.fromIterable(roleList);
    }
}
