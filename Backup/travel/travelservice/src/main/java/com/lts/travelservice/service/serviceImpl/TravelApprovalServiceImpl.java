package com.lts.travelservice.service.serviceImpl;

import com.lts.travelservice.common.utils.Constants;
import com.lts.travelservice.domain.TravelHistoryVO;
import com.lts.travelservice.entity.StatusMaster;
import com.lts.travelservice.entity.TravelHistory;
import com.lts.travelservice.entity.TravelStatus;
import com.lts.travelservice.mapper.CommonMapper;
import com.lts.travelservice.repository.*;
import com.lts.travelservice.responseModal.UserProfileVO;
import com.lts.travelservice.responseModal.UserResponse;
import com.lts.travelservice.responseModal.UserTravelHistoryReponse;
import com.lts.travelservice.service.TravelApprovalService;
import org.reactivestreams.Publisher;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.core.io.buffer.DataBufferFactory;
import org.springframework.core.io.buffer.DataBufferUtils;
import org.springframework.core.io.buffer.DefaultDataBufferFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class TravelApprovalServiceImpl implements TravelApprovalService {

    private final static Logger LOGGER = LoggerFactory.getLogger(TravelApprovalServiceImpl.class);

    @Autowired
    private WebClient.Builder webClientBuilder;

    @Autowired
    CommonMapper commonMapper;

    @Autowired
    private TravelStatusRepository travelStatusRepository;

    @Autowired
    private TravelHistoryRepository travelHistoryRepository;

    @Autowired
    private StatusMasterRepository statusMasterRepository;

    @Autowired
    private TravelLocationRepository travelLocationRepository;

    @Autowired
    private TravelModeRepository travelModeRepository;

    @Override
    public Flux<TravelHistoryVO> rejectTravelRequest(List<TravelHistoryVO> travelHistoryVOList, String empCode, String roleName) {
        LOGGER.info("TravelApprovalServiceImpl: rejectTravelRequest Started");

        Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
                .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
                .retrieve()
                .bodyToMono(UserResponse.class)
                .flatMap(response -> {
                    if (response != null && response.getData() != null) {
                        return Mono.just(response.getData());
                    } else {
                        return Mono.error(new RuntimeException("User not found"));
                    }
                });

        AtomicInteger highestLevel = new AtomicInteger(0);

        return Flux.fromIterable(travelHistoryVOList)
                .flatMap(request -> userResponseMono.flatMapMany(userProfile ->
                        travelStatusRepository.findByTravelIdAndApproverId(request.getId(), userProfile.getId())
                                .flatMap(foundTravelStatus -> {
                                    highestLevel.set(Math.max(highestLevel.get(), foundTravelStatus.getApproverLevel()));
                                    System.out.println(highestLevel.get());
                                    if (foundTravelStatus.getStatusId() == 1 || foundTravelStatus.getStatusId() == 8) {
                                        return travelStatusRepository.findByTravelIdAndApproverLevel(request.getId(), foundTravelStatus.getApproverLevel())
                                                .flatMap(nextTravelStatus -> {
                                                    nextTravelStatus.setStatusId(3);
                                                    nextTravelStatus.setApproverComment(request.getApproverComment());
                                                    nextTravelStatus.setLastModifiedDate(LocalDateTime.now());
                                                    nextTravelStatus.setLastModifiedBy(userProfile.getId());
                                                    return travelStatusRepository.save(nextTravelStatus)
                                                            .thenReturn(request);
                                                });
                                    } else {
                                        return Mono.empty();
                                    }
                                })
                                .switchIfEmpty(Mono.error(new RuntimeException("WFH status not found")))
                ))
                .doOnComplete(() -> LOGGER.info("TravelApprovalServiceImpl: rejectTravelRequest Completed"));
    }

    @Override
    public Flux<TravelHistoryVO> approveTravelRequest(List<TravelHistoryVO> travelHistoryVOList, String empCode, String roleName) {{
        LOGGER.info("TravelApprovalServiceImpl: approveTravelRequest Started");
        Mono<UserProfileVO> userResponseMono = webClientBuilder.build().get()
                .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
                .retrieve()
                .bodyToMono(UserResponse.class)
                .flatMap(response -> {
                    if (response != null && response.getData() != null) {
                        return Mono.just(response.getData());
                    } else {
                        return Mono.empty();
                    }
                });
        AtomicInteger highestLevel = new AtomicInteger(0);
        return Flux.fromIterable(travelHistoryVOList)
                .flatMap(requests -> userResponseMono.flatMapMany(userProfile ->
                        travelStatusRepository
                                .findByTravelIdAndApproverId(requests.getId(), userProfile.getId())
                                .flatMap(foundOutObject -> {
                                    if (foundOutObject != null) {
                                        highestLevel.set(Math.max(highestLevel.get(), foundOutObject.getApproverLevel()));
                                        System.out.println(highestLevel.get());
                                        return travelStatusRepository
                                                .findByTravelIdAndApproverLevel(requests.getId(), foundOutObject.getApproverLevel())
                                                .flatMap(nextTravelStatus -> {
                                                    nextTravelStatus.setStatusId(2);
                                                    nextTravelStatus.setApproverComment(requests.getApproverComment());
                                                    nextTravelStatus.setLastModifiedDate(LocalDateTime.now());
                                                    nextTravelStatus.setLastModifiedBy(userProfile.getId());
                                                    return travelStatusRepository.save(nextTravelStatus)
                                                            .thenReturn(requests);
                                                });
                                    } else {
                                        return Mono.empty();
                                    }
                                })
                                .thenMany(Mono.fromCallable(() -> highestLevel.get())
                                        .flatMapMany(level -> {
                                            if (level != 4) {
                                                return travelStatusRepository
                                                        .findByTravelIdAndApproverLevel(requests.getId(), level + 1)
                                                        .doOnNext(a -> System.out.println(requests.getId() + " " + level))
                                                        .collectList()
                                                        .flatMapMany(nextApproverStatusList -> {
                                                            if (!nextApproverStatusList.isEmpty()) {
                                                                return Flux.fromIterable(nextApproverStatusList)
                                                                        .flatMap(nextApproverStatus -> {
                                                                            if (nextApproverStatus.getStatusId() == 8) {
                                                                                nextApproverStatus.setStatusId(1);
                                                                                nextApproverStatus.setLastModifiedDate(LocalDateTime.now());
                                                                            }
                                                                            return travelStatusRepository.save(nextApproverStatus);
                                                                        }).then(Mono.just(requests));
                                                            } else {
                                                                requests.setIsFinal(false);
                                                                return Mono.just(requests);
                                                            }
                                                        });
                                            } else {
                                                requests.setIsFinal(true);
                                                return Mono.just(requests);
                                            }
                                        })
                                )
                                .switchIfEmpty(Mono.defer(() -> {
                                    LOGGER.error("User not found for empcode: {}", empCode);
                                    return Mono.error(new RuntimeException("User not found"));
                                }))
                ))
                .doOnComplete(() -> LOGGER.info("TravelApprovalServiceImpl: approveTraavelRequest Completed"));
    }

    }

    @Override
    public Flux<UserTravelHistoryReponse> getAllTravelRequestForApprover(String empCode) {
        return webClientBuilder.build().get()
                .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
                .bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
                    UserProfileVO user = userResponse.getData();
                    Flux<TravelStatus> travelStatusFlux = travelStatusRepository.findByApproverIdAndStatusId(user.getId(),
                            1);
                    return travelStatusFlux
                            .flatMap(travelStatus -> travelHistoryRepository.findById(travelStatus.getTravelId())
                                    .flatMap(travelHistory -> statusMasterRepository.findById(travelStatus.getStatusId())
                                            .flatMap(statusMaster -> {
                                                TravelHistoryVO travelHistoryVO = commonMapper
                                                        .mapTravelHistoryFromBO(travelHistory);

                                                return webClientBuilder.build().get()
                                                        .uri(Constants.USER_SERVICE_URL
                                                                + "/api/user/get-user-by-id/"
                                                                + travelHistory.getUserId())
                                                        .retrieve().bodyToMono(UserResponse.class)
                                                        .flatMap(userProfileResponse -> {
                                                            UserProfileVO userProfile = userProfileResponse
                                                                    .getData();
                                                            travelHistoryVO
                                                                    .setUserName(userProfile.getFirstName()
                                                                            + " " + userProfile.getLastName());
                                                            travelHistoryVO.setTravelStatus(
                                                                    statusMaster.getStatusName());
                                                            travelHistoryVO.setTravelId(travelHistory.getId());
                                                            return Mono.just(setUserTravelHistoryResponse(travelHistoryVO,travelStatus,travelHistory,statusMaster));
                                                        });
                                            })))
                            .collectSortedList(Comparator.comparing(UserTravelHistoryReponse::getTravelId).reversed())
                            .flatMapMany(Flux::fromIterable);
                });

    }
/*

    private Flux<UserTravelHistoryReponse> getAllUserTravelDataforApproval(Flux<TravelStatus> travelStatusFlux) {
        return travelStatusFlux.flatMap(travelStatus -> travelHistoryRepository.findById(travelStatus.getTravelId())
                        .flatMap(travelHistory -> statusMasterRepository.findById(travelStatus.getStatusId())
                                .flatMap(statusMaster -> {
                                    System.out.println(statusMaster.getStatusName());
                                    TravelHistoryVO travelHistoryVO = commonMapper
                                            .mapTravelHistoryFromBO(travelHistory);

                                    return webClientBuilder.build().get()
                                            .uri(Constants.USER_SERVICE_URL
                                                    + "/api/user/get-user-by-id/"
                                                    + travelHistory.getUserId())
                                            .retrieve().bodyToMono(UserResponse.class)
                                            .flatMap(userProfileResponse -> {
                                                UserProfileVO userProfile = userProfileResponse
                                                        .getData();
                                                travelHistoryVO.setUserName(userProfile.getFirstName()
                                                        + " " + userProfile.getLastName());
                                                travelHistoryVO.setStatus(statusMaster.getStatusName());
                                                travelHistoryVO.setApproverComment(travelStatus.getApproverComment());

                                                return Mono.just(setUserTravelHistoryResponse(travelHistoryVO,travelStatus,travelHistory));

                                });})));
    }
*/

    private UserTravelHistoryReponse setUserTravelHistoryResponse(TravelHistoryVO originalTravelHistory, TravelStatus latestTravelStatus, TravelHistory travelHistory, StatusMaster statusMaster) {

        UserTravelHistoryReponse userTravelHistoryReponse = new UserTravelHistoryReponse();
        userTravelHistoryReponse = commonMapper.mapTravelHistoryUserResponseFromBO(originalTravelHistory);
        userTravelHistoryReponse.setFinalApproverLevel(latestTravelStatus.getApproverLevel());
        userTravelHistoryReponse.setUserId(travelHistory.getUserId());
        userTravelHistoryReponse.setEmpCode(originalTravelHistory.getEmpCode());
        userTravelHistoryReponse.setTravelId(travelHistory.getId());
        userTravelHistoryReponse.setAppliedDate(originalTravelHistory.getAppliedDate());
        userTravelHistoryReponse.setTravelStatus(statusMaster.getStatusName());
        userTravelHistoryReponse.setUserName(originalTravelHistory.getUserName());
        userTravelHistoryReponse.setTravelOriginDesc(getTravelOriginDesc(originalTravelHistory,travelHistory));
        userTravelHistoryReponse.setTravelDestinationDesc(getTravelDestinationDesc(originalTravelHistory,travelHistory));
        userTravelHistoryReponse.setTravelReasonDesc(travelHistory.getTravelReasonDesc());
        byte[] imageData = travelHistory.getFileData();
       /* DataBufferFactory dataBufferFactory= new DefaultDataBufferFactory();
        DataBuffer dataBuffer= dataBufferFactory.wrap(imageData);
        Flux<DataBuffer> image= Flux.just(dataBuffer);
        */userTravelHistoryReponse.setFileData(imageData);
        userTravelHistoryReponse.setTravelModeDesc(getTravelModeDesc(originalTravelHistory,travelHistory));
        userTravelHistoryReponse.setApproverComment(originalTravelHistory.getApproverComment());
        return  userTravelHistoryReponse;
        }

    private String getTravelModeDesc(TravelHistoryVO originalTravelHistory, TravelHistory travelHistory) {
        String travelModeDesc="";
        if(travelHistory.getTravelModeId()==1){
            travelModeDesc="By Air";
        }
        else if(travelHistory.getTravelModeId()==2){
            travelModeDesc="By Train";

        } else if (travelHistory.getTravelModeId()==3) {
            travelModeDesc="By Bus";

        }else {
            travelModeDesc=travelHistory.getTravelModeDesc();
        }
        return travelModeDesc;
    }

    private String getTravelOriginDesc(TravelHistoryVO originalTravelHistory, TravelHistory travelHistory) {
        String travelOriginDesc="";
        if(travelHistory.getTravelOriginId()==1){
            travelOriginDesc="Travel To USA";
        }
        else if(travelHistory.getTravelOriginId()==2){
            travelOriginDesc="Travel To Bengaluru";

        } else if (travelHistory.getTravelOriginId()==3) {
            travelOriginDesc="Travel To Noida";

        }else {
            travelOriginDesc=travelHistory.getTravelOriginDesc();
        }
        return travelOriginDesc;
    }

    private String getTravelDestinationDesc(TravelHistoryVO originalTravelHistory, TravelHistory travelHistory) {
        String travelDestDesc="";
        if(travelHistory.getTravelOriginId()==1){
            travelDestDesc="Travel To USA";
        }
        else if(travelHistory.getTravelOriginId()==2){
            travelDestDesc="Travel To Bengaluru";

        } else if (travelHistory.getTravelOriginId()==3) {
            travelDestDesc="Travel To Noida";

        }else {
            travelDestDesc=travelHistory.getTravelDestinationDesc();
        }
        return travelDestDesc;
    }
}
