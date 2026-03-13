package com.galaxe.lts.holidayservice.service.serviceImpl;

import java.io.IOException;
import java.util.List;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.galaxe.lts.holidayservice.responseModal.CityDto;


import reactor.core.publisher.Flux;

public class HolidayLocationDeserializer extends JsonDeserializer<Flux<CityDto>>{
	
    @Override
    public Flux<CityDto> deserialize(JsonParser jsonParser, DeserializationContext deserializationContext) throws IOException {
        ObjectMapper objectMapper = new ObjectMapper();
        List<CityDto> locationDto = objectMapper.readValue(jsonParser, new TypeReference<List<CityDto>>() {});
        return Flux.fromIterable(locationDto);
    }
    
}

