package com.galaxe.lts.holidayservice.service.serviceImpl;


import java.io.IOException;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.galaxe.lts.holidayservice.responseModal.LocationDto;

import reactor.core.publisher.Flux;

public class HolidayLocationSerializer extends JsonSerializer<Flux<LocationDto>>{

	@Override
	public void serialize(Flux<LocationDto> flux, JsonGenerator jsonGenerator, SerializerProvider serializerProvider)
			throws IOException {
		jsonGenerator.writeStartArray();
		flux.subscribe(role -> {
			try {
				serializerProvider.defaultSerializeValue(role, jsonGenerator);
			} catch (IOException e) {
				e.printStackTrace();
			}
		});
		jsonGenerator.writeEndArray();
	}
}

