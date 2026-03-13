package com.galaxe.lts.LeaveService.serviceImpl;


import java.io.IOException;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.galaxe.lts.LeaveService.domain.LeaveStatusVO;
import com.galaxe.lts.LeaveService.entity.LeaveStatus;

import reactor.core.publisher.Flux;

public class LeaveStatusFluxSerializer extends JsonSerializer<Flux<LeaveStatusVO>>{

	@Override
	public void serialize(Flux<LeaveStatusVO> flux, JsonGenerator jsonGenerator, SerializerProvider serializerProvider)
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

