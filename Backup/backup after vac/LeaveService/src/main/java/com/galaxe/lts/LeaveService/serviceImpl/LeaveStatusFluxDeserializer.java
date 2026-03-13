package com.galaxe.lts.LeaveService.serviceImpl;

import java.io.IOException;
import java.util.List;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.galaxe.lts.LeaveService.domain.LeaveStatusVO;
import com.galaxe.lts.LeaveService.entity.LeaveStatus;

import reactor.core.publisher.Flux;

public class LeaveStatusFluxDeserializer extends JsonDeserializer<Flux<LeaveStatusVO>> {

    @Override
    public Flux<LeaveStatusVO> deserialize(JsonParser jsonParser, DeserializationContext deserializationContext) throws IOException {
        ObjectMapper objectMapper = new ObjectMapper();
        List<LeaveStatusVO> roleList = objectMapper.readValue(jsonParser, new TypeReference<List<LeaveStatusVO>>() {});
        return Flux.fromIterable(roleList);
    }
}

