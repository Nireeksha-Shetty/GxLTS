package com.lts.travelservice.service.serviceImpl;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lts.travelservice.domain.TravelStatusVO;
import reactor.core.publisher.Flux;

import java.io.IOException;
import java.util.List;

public class TravelStatusFluxDeserializer extends JsonDeserializer<Flux<TravelStatusVO>> {

    @Override
    public Flux<TravelStatusVO> deserialize(JsonParser jsonParser, DeserializationContext deserializationContext) throws IOException {
        ObjectMapper objectMapper = new ObjectMapper();
        List<TravelStatusVO> roleList = objectMapper.readValue(jsonParser, new TypeReference<List<TravelStatusVO>>() {});
        return Flux.fromIterable(roleList);
    }
}

