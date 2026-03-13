package com.galaxe.lts.LeaveService.serviceImpl;
//package com.lts.LeaveService.serviceImpl;
//
//
//import com.fasterxml.jackson.core.JsonParser;
//import com.fasterxml.jackson.databind.DeserializationContext;
//import com.fasterxml.jackson.databind.JsonDeserializer;
//import com.fasterxml.jackson.databind.JsonNode;
//import com.fasterxml.jackson.databind.ObjectMapper;
//import com.fasterxml.jackson.databind.deser.std.StdDeserializer;
//import com.fasterxml.jackson.databind.node.ObjectNode;
//import com.lts.LeaveService.LeaveServiceApplication;
//import com.lts.LeaveService.domain.LeaveType;
//
//import org.slf4j.Logger;
//import org.slf4j.LoggerFactory;
//import reactor.core.publisher.Mono;
//
//import java.io.IOException;
//public class MonoLeaveTypeDeserializer extends JsonDeserializer<Mono<LeaveType>> {
//
//	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);
//
//	@Override
//	public Mono<LeaveType> deserialize(JsonParser jsonParser, DeserializationContext deserializationContext) throws IOException {
//		LOGGER.info("MonoLeaveTypeDeserializer : deserialize() Started");
//	    ObjectMapper mapper = (ObjectMapper) jsonParser.getCodec();
//	    ObjectNode root = mapper.readTree(jsonParser);
//
//	    Integer id = root.get("id").asInt();
//	    String leaveType = root.get("leaveType").asText();
//	    boolean isEnabled = root.get("isEnabled").asBoolean();
//	    Integer fkLeaveCategoryId = root.get("fkLeaveCategoryId").asInt();
//
//	    LeaveType leaveTypeObject = new LeaveType();
//	    leaveTypeObject.setId(id);
//	    leaveTypeObject.setLeaveType(leaveType);
//	    leaveTypeObject.setEnabled(isEnabled);
//	    leaveTypeObject.setFkLeaveCategoryId(fkLeaveCategoryId);
//		LOGGER.info("Leave Type Object : " + leaveTypeObject);
//	    return Mono.just(leaveTypeObject); 
//	}
//}