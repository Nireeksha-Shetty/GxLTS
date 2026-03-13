package com.lts.LeaveService.serviceImpl;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.lts.LeaveService.domain.LeaveType;

import java.io.IOException;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import reactor.core.publisher.Mono;

import java.io.IOException;

public class MonoLeaveTypeSerializer extends JsonSerializer<Mono<LeaveType>> {

    @Override
    public void serialize(Mono<LeaveType> monoLeaveType, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
        jsonGenerator.writeStartObject(); 
        LeaveType leaveType = monoLeaveType.block(); 
        jsonGenerator.writeNumberField("id", leaveType.getId());
        jsonGenerator.writeStringField("leaveType", leaveType.getLeaveType());
        jsonGenerator.writeBooleanField("isEnabled", leaveType.isEnabled());
        jsonGenerator.writeNumberField("fkLeaveCategoryId", leaveType.getFkLeaveCategoryId());
        jsonGenerator.writeEndObject(); 
    }
}