package com.lts.travelservice.controller;

import com.lts.travelservice.domain.APIResponse;
import com.lts.travelservice.domain.TravelHistoryVO;
import com.lts.travelservice.service.TravelHistoryService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.List;

@RestController
@RequestMapping("/api/travel")
@CrossOrigin("*")
public class TravelHistoryController {

    private final static Logger LOGGER = LoggerFactory.getLogger(TravelHistoryController.class);

    @Autowired
    TravelHistoryService travelHistoryService;

    @PostMapping(value = "/apply-travel-request")
    public Mono<APIResponse> addTravelRequest(@RequestBody TravelHistoryVO travelHistoryVO) {
        LOGGER.info("TravelHistoryController: addLeave() Started");

        return travelHistoryService.addTravelRequest(travelHistoryVO)
                .map(response -> {
                    LOGGER.info("TravelHistoryController: addTravelRequest() Completed");
                    return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
                })
                .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add Travel Request"))
                .onErrorResume(exception -> {
                    LOGGER.error("TravelHistoryController: addTravelRequest() Error", exception);
                    return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
                });
    }

    @GetMapping("/get-all-travel-modes")
    public Mono<APIResponse> getAllTravelModes() {
        LOGGER.info("TravelHistoryController: getAllTravelModes() Started");

        return travelHistoryService.getAllTravelModes().collectList()
                .map(response -> {
                    LOGGER.info("TravelHistoryController: getAllTravelModes() Completed");
                    return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Travel Modes retrieved successfully", response);
                })
                .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve Travel Modes"))
                .onErrorResume(exception -> {
                    LOGGER.error("TravelHistoryController: getAllTravelModes() Error", exception);
                    return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
                });
    }

    @GetMapping("/get-all-travel-locations")
    public Mono<APIResponse> getAllTravelLocations() {
        LOGGER.info("TravelHistoryController: getAllTravelLocations() Started");

        return travelHistoryService.getAllTravelLocations().collectList()
                .map(response -> {
                    LOGGER.info("TravelHistoryController: getAllTravelLocations() Completed");
                    return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Travel Locations retrieved successfully", response);
                })
                .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve Travel Locations"))
                .onErrorResume(exception -> {
                    LOGGER.error("TravelHistoryController: getAllTravelReasons() Error", exception);
                    return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
                });
    }

    @PostMapping("/cancel-travel-request/{empCode}")
    public Mono<APIResponse> cancelTravelRequest(@RequestBody List<TravelHistoryVO> travelHistoryVO, @PathVariable("empCode") String empCode) {
        LOGGER.info("TravelHistoryController: cancelTravelRequest() Started");

        return travelHistoryService.cancelTravelRequest(travelHistoryVO, empCode).collectList()
                .map(responseList -> {
                    LOGGER.info("TravelHistoryController: cancelTravelRequest() Completed");
                    return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), "Travel Requests canceled successfully");
                })
                .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to cancel Travel Request"))
                .onErrorResume(exception -> {
                    LOGGER.error("TravelHistoryController: cancelTravelRequest() Error", exception);
                    return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
                });
    }

    @GetMapping("/get-all-travel-requests-of-user/{empCode}")
    public Mono<APIResponse> getAllTravelRequestsOfUser(@PathVariable("empCode") String empCode) {
        LOGGER.info("TravelHistoryController: getAllTravelRequestsOfUser() Started");

        return travelHistoryService.getAllTravelRequestsOfUser(empCode).collectList()
                .map(response -> {
                    LOGGER.info("TravelHistoryController: getAllTravelRequestsOfUser() Completed");
                    return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Travel Request retrieved successfully", response);
                })
                .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve Travel Request"))
                .onErrorResume(exception -> {
                    LOGGER.error("TravelHistoryController: getAllTravelRequestsOfUser() Error", exception);
                    return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
                });
    }

    @GetMapping("/get-all-travel-of-user-with-approver-details/{empCode}")
    public Mono<APIResponse> getAllTravelRequestOfUserWithApproverDetails(@PathVariable("empCode") String empCode) {
        LOGGER.info("TravelHistoryController: getAllTravelRequestOfUserWithApproverDetails() Started");

        return travelHistoryService.getAlTravelRequestOfUserWithApproverDetails(empCode).collectList()
                .map(response -> {
                    LOGGER.info("TravelHistoryController: getAllTravelRequestOfUserWithApproverDetails() Completed");
                    return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Travel Request retrieved successfully", response);
                })
                .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve Travel Request"))
                .onErrorResume(exception -> {
                    LOGGER.error("TravelHistoryController: getAllTravelRequestOfUserWithApproverDetails() Error", exception);
                    return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
                });
    }

    @GetMapping("/get-all-travel-request-of-user-for-cancellation/{empCode}")
    public Mono<APIResponse> getAllTravelRequestOfUserForCancellation(@PathVariable("empCode") String empCode) {
        LOGGER.info("TravelHistoryController: getAllTravelRequestOfUserForCancellation() Started");

        return travelHistoryService.getAllTravelRequestOfUserForCancellation(empCode).collectList()
                .map(response -> {
                    LOGGER.info("TravelHistoryController: getAllTravelRequestOfUserForCancellation() Completed");
                    return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Travel Request For Canellation retrieved successfully", response);
                })
                .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve Travel Request"))
                .onErrorResume(exception -> {
                    LOGGER.error("TravelHistoryController: getAllTravelRequestOfUserForCancellation() Error", exception);
                    return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
                });
    }

    @PostMapping("/get-filtered-travel-request-of-user/{empCode}")
    public Mono<APIResponse> filterTravelRequestOfUser (@RequestBody TravelHistoryVO travelHistoryVO, @PathVariable("empCode") String empCode) {
        LOGGER.info("TravelHistoryController: filterTravelRequestOfUser() Started");
        System.out.println("started");
        return travelHistoryService.filterTravelRequestDataOfUser(travelHistoryVO, empCode).collectList()
                .map(response -> {
                    LOGGER.info("TravelHistoryController: filterTravelRequestOfUser() Completed");
                    return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Travel request retrieved successfully", response);
                })
                .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve travel request"))
                .onErrorResume(exception -> {
                    LOGGER.error("TravelHistoryController: filterTravelRequestOfUser() Error", exception);
                    return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
                });
    }

    @GetMapping("/get-travel-request-status-with-approver/{travelHistoryId}")
    public Mono<APIResponse> getTravelRequestStatusWithApprover(@PathVariable("travelHistoryId") Integer travelHistoryId) {
        LOGGER.info("TravelHistoryController: getTravelRequestStatusWithApprover() Started");

        return travelHistoryService.getTravelStatusFluxNew(travelHistoryId).collectList().map(response -> {
            LOGGER.info("TravelHistoryController: getTravelRequestStatusWithApprover() Completed");
            return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(),
                    "Travel Request status with approver retrieved successfully", response);
        }).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
                "Failed to get Travel Request Data")).onErrorResume(exception -> {
            LOGGER.error("TravelHistoryController: getTravelRequestStatusWithApprover() Error", exception);
            return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
                    HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
        });
    }

}
