package com.galaxe.lts.LeaveService.serviceImpl;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.common.utils.Constants;
import com.galaxe.lts.LeaveService.domain.CompOffHistoryVO;
import com.galaxe.lts.LeaveService.domain.LeaveHistoryVO;
import com.galaxe.lts.LeaveService.entity.CompOffHistory;
import com.galaxe.lts.LeaveService.entity.CompOffStatus;
import com.galaxe.lts.LeaveService.entity.LeaveStatus;
import com.galaxe.lts.LeaveService.repository.CompOffHistoryRepository;
import com.galaxe.lts.LeaveService.repository.CompOffStatusRepository;
import com.galaxe.lts.LeaveService.repository.NegetiveLeaveConfigRepository;
import com.galaxe.lts.LeaveService.responseModal.RoleResponse;
import com.galaxe.lts.LeaveService.responseModal.RoleVO;
import com.galaxe.lts.LeaveService.responseModal.UserProfileVO;
import com.galaxe.lts.LeaveService.responseModal.UserResponse;
import com.galaxe.lts.LeaveService.service.CompOffHistoryService;
import com.galaxe.lts.LeaveService.service.LeaveHistoryService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import reactor.core.publisher.Mono;

@Service
public class CompOffHistoryServiceImpl implements CompOffHistoryService {

	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;
	
	@Autowired
	CompOffHistoryRepository compOffHistoryRepository;
	
	@Autowired
	CompOffStatusRepository compOffStatusRepository;
	
	@Autowired
	CommonMapper commonMapper;

	@Override
	public Mono<CompOffHistoryVO> applyCompOff(CompOffHistoryVO compOffHistoryVO, String empCode) {
		   return webClientBuilder.build().get()
		            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
		            .retrieve()
		            .bodyToMono(UserResponse.class)
		            .flatMap(userResponse -> {
		                UserProfileVO user1 = userResponse.getData();

		                if (user1 != null) {
						List<Integer> satisfyingStatusIds = new ArrayList<>();

						return compOffHistoryRepository.findByUserId(user1.getId()).filter(
								existingCompOff -> existingCompOff.getDate().equals(compOffHistoryVO.getDate()))
								.doOnNext(a-> System.out.println(a))
								.flatMap(existingCompOff -> compOffStatusRepository.findByCompOffId(existingCompOff.getId())
										.filter(compOffStatus -> compOffStatus.getStatusId() != 8).collectList())
								.flatMap(filteredCompOffStatusList -> {
									CompOffStatus latestCompOffStatusStatusList = filteredCompOffStatusList.stream()
											.max(Comparator.comparing(CompOffStatus::getLastModifiedDate)).orElse(null);                     									

									if (latestCompOffStatusStatusList != null
											&& (latestCompOffStatusStatusList.getStatusId() == 1
													|| latestCompOffStatusStatusList.getStatusId() == 2
													|| latestCompOffStatusStatusList.getStatusId() == 5
													|| latestCompOffStatusStatusList.getStatusId() == 7)) {
										satisfyingStatusIds.add(latestCompOffStatusStatusList.getId());
									}

									return Mono.just(satisfyingStatusIds);
								}).collectList().flatMap(collectedSatisfyingStatusIds -> {
									boolean allListsEmpty = collectedSatisfyingStatusIds.stream()
											.allMatch(List::isEmpty);

									if (allListsEmpty) {
										return processCompOff(compOffHistoryVO, user1.getId())
												.switchIfEmpty(Mono.just(compOffHistoryVO));
									} else {
										System.out.println("Satisfying Status IDs: " + collectedSatisfyingStatusIds);

										compOffHistoryVO.setMessage("Comp Off with coinciding dates already exists");
										return Mono.just(compOffHistoryVO);
									}
								}).single().cast(CompOffHistoryVO.class);

					} else {
						compOffHistoryVO.setMessage("Invalid user or role information");
						return Mono.just(compOffHistoryVO);
					}
				});
	}
	
	private Mono<CompOffHistoryVO> processCompOff(CompOffHistoryVO compOffHistoryVO, Integer userId) {
		CompOffHistory CompOffHistory = commonMapper.mapCompOffFromVO(compOffHistoryVO);
		CompOffHistory.setCreatedBy(userId);
		CompOffHistory.setCreatedDate(LocalDateTime.now());
		CompOffHistory.setLastModifiedBy(userId);
		CompOffHistory.setLastModifiedDate(LocalDateTime.now());
		CompOffHistory.setCreatedBy(null);
	    return compOffHistoryRepository.save(CompOffHistory)
	            .map(savedCompOff -> {
	                compOffHistoryVO.setMessage("CompOff applied successfully");
	                return compOffHistoryVO;
	            });
	}


}
