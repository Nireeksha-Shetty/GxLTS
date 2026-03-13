package com.lts.travelservice.controller;

import com.lts.travelservice.domain.APIResponse;
import com.lts.travelservice.domain.TravelHistoryVO;
import com.lts.travelservice.service.TravelApprovalService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.List;

@RestController
@RequestMapping("/api/travel")
@CrossOrigin("*")
public class TravelApprovalController {

        private final static Logger LOGGER = LoggerFactory.getLogger(TravelApprovalController.class);

        @Autowired
        private TravelApprovalService travelApprovalService;

        @GetMapping("/get-all-travel-request-for-approver/{empCode}")
        public Mono<APIResponse> getAllTravelRequestForApprover(@PathVariable("empCode") String empCode) {
        LOGGER.info("TravelApprovalController: getAllTravelRequestForApprover() Started");

        return travelApprovalService.getAllTravelRequestForApprover(empCode).collectList().map(response -> {
            LOGGER.info("TravelApprovalController: getAllTravelRequestForApprover() Completed");
            return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
                    "Travel History retrieved successfully", response);
        }).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
                "Failed to get travel History")).onErrorResume(exception -> {
            LOGGER.error("TravelApprovalController: getAllTravelRequestForApprover() Error", exception);
            return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
                    HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
        });
    }

        @PostMapping("/reject-travel-request/{empCode}/{roleName}")
        public Mono<APIResponse> rejectTravelRequest(@RequestBody List<TravelHistoryVO> travelHistoryVOList, @PathVariable("empCode") String empCode, @PathVariable("roleName") String roleName) {
        LOGGER.info("TravelApprovalController: rejectTravelRequest() Started");

        return travelApprovalService.rejectTravelRequest(travelHistoryVOList, empCode,roleName).collectList()
                .map(response -> {
                    LOGGER.info("TravelApprovalController: rejectTravelRequest() Completed");
                    return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Travel request rejected successfully", response);
                })
                .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to reject travel request"))
                .onErrorResume(exception -> {
                    LOGGER.error("TravelApprovalController: rejectTravelRequest() Error", exception);
                    return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
                });
    }

        @PostMapping("/approve-travel-request/{empCode}/{roleName}")
        public Mono<APIResponse> approveTravelRequest(@RequestBody List<TravelHistoryVO> travelHistoryVOList, @PathVariable("empCode") String empCode,@PathVariable("roleName") String roleName) {
        LOGGER.info("TravelApprovalController: approveTravelRequest( Started");

        return travelApprovalService.approveTravelRequest(travelHistoryVOList, empCode,roleName).collectList()
                .map(response -> {
                    LOGGER.info("TravelApprovalController: approveTravelRequest() Completed");
                    return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Travel Request approved successfully", response);
                })
                .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to approve Travel Request"))
                .onErrorResume(exception -> {
                    LOGGER.error("TravelApprovalController: approveTravelRequest() Error", exception);
                    return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
                });
    }



}
