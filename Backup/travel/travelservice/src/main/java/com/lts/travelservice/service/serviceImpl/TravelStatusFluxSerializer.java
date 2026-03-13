package com.lts.travelservice.service.serviceImpl;


import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.lts.travelservice.domain.TravelStatusVO;
import reactor.core.publisher.Flux;

import java.io.IOException;

public class TravelStatusFluxSerializer extends JsonSerializer<Flux<TravelStatusVO>>{

	@Override
	public void serialize(Flux<TravelStatusVO> flux, JsonGenerator jsonGenerator, SerializerProvider serializerProvider)
			throws IOException {
		jsonGenerator.writeStartArray();
		flux.subscribe(status -> {
			try {
				serializerProvider.defaultSerializeValue(status, jsonGenerator);
			} catch (IOException e) {
				e.printStackTrace();
			}
		});
		jsonGenerator.writeEndArray();
	}
}

