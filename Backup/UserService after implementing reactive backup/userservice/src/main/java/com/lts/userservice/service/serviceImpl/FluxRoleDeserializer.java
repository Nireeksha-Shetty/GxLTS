

package com.lts.userservice.service.serviceImpl;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.deser.std.StdDeserializer;
import com.lts.userservice.domain.Role;
import com.lts.userservice.modal.RoleVO;

import reactor.core.publisher.Flux;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
//
//public class FluxRoleDeserializer extends StdDeserializer<Flux<RoleVO>> {
//    public FluxRoleDeserializer() {
//        super(Flux.class);
//    }
//
//    @Override
//    public Flux<RoleVO> deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
//        JsonNode node = p.getCodec().readTree(p);
//        List<RoleVO> roleVOList = new ArrayList<>();
//        
//        // Assuming that your JSON structure contains an array of RoleVO objects
//        if (node.isArray()) {
//            for (JsonNode roleNode : node) {
//                RoleVO roleVO = roleNode.traverse(p.getCodec()).readValueAs(RoleVO.class);
//                roleVOList.add(roleVO);
//            }
//        }
//
//        return Flux.fromIterable(roleVOList);
//    }
//}

public class FluxRoleDeserializer extends JsonDeserializer<Flux<Role>> {
    @Override
    public Flux<Role> deserialize(JsonParser jsonParser, DeserializationContext deserializationContext) throws IOException {
        // Deserialize the JSON to a List<Role> or any other representation
        ObjectMapper objectMapper = new ObjectMapper();
        List<Role> roleList = objectMapper.readValue(jsonParser, new TypeReference<List<Role>>() {});

        // Convert the List<Role> to a Flux<Role> and return
        return Flux.fromIterable(roleList);
    }
}
