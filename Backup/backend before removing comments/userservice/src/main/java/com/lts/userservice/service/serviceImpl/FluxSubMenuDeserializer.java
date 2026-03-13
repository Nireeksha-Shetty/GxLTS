package com.lts.userservice.service.serviceImpl;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.deser.std.StdDeserializer;
import com.lts.userservice.domain.Role;
import com.lts.userservice.domain.SubMenu;
import com.lts.userservice.modal.RoleVO;

import reactor.core.publisher.Flux;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

public class FluxSubMenuDeserializer extends JsonDeserializer<Flux<SubMenu>> {
    @Override
    public Flux<SubMenu> deserialize(JsonParser jsonParser, DeserializationContext deserializationContext) throws IOException {
        // Deserialize the JSON to a List<Role> or any other representation
        ObjectMapper objectMapper = new ObjectMapper();
        List<SubMenu> subMenuList = objectMapper.readValue(jsonParser, new TypeReference<List<SubMenu>>() {});

        // Convert the List<Role> to a Flux<Role> and return
        return Flux.fromIterable(subMenuList);
    }
}