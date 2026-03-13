package com.lts.leaveservice.service.impl;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.deser.std.StdDeserializer;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.lts.leaveservice.domain.LeaveType;

import reactor.core.publisher.Mono;

import java.io.IOException;
public class MonoLeaveTypeDeserializer extends JsonDeserializer<Mono<LeaveType>> {

	@Override
	public Mono<LeaveType> deserialize(JsonParser jsonParser, DeserializationContext deserializationContext) throws IOException {
	    ObjectMapper mapper = (ObjectMapper) jsonParser.getCodec();
	    ObjectNode root = mapper.readTree(jsonParser);

	    // Extract values from the JSON object
	    Integer id = root.get("id").asInt();
	    String leaveType = root.get("leaveType").asText();
	    boolean isEnabled = root.get("isEnabled").asBoolean();
	    Integer fkLeaveCategoryId = root.get("fkLeaveCategoryId").asInt();

	    LeaveType leaveTypeObject = new LeaveType();
	    leaveTypeObject.setId(id);
	    leaveTypeObject.setLeaveType(leaveType);
	    leaveTypeObject.setEnabled(isEnabled);
	    leaveTypeObject.setFkLeaveCategoryId(fkLeaveCategoryId);

	    return Mono.just(leaveTypeObject); // Wrap the LeaveType object in a Mono
	}
}