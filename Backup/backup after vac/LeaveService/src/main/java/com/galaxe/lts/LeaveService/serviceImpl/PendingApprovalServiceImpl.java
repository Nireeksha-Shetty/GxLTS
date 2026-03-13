package com.galaxe.lts.LeaveService.serviceImpl;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.domain.PendingApprovalsVO;
import com.galaxe.lts.LeaveService.responseModal.HistoryResponse;
import com.galaxe.lts.LeaveService.service.PendingApprovalService;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class PendingApprovalServiceImpl implements PendingApprovalService {
	private final static Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Override
	public Flux<PendingApprovalsVO> getAllPendingApprovals(String empCode) {
        LOGGER.info("PendingApprovalServiceImpl: getAllPendingApprovals Started");

		List<String> serviceNames = List.of("Leave", "WFO", "WFH", "Leave-Cancellation", "Travel", "Comp-Off");
		return Flux.fromIterable(serviceNames).flatMap(serviceName -> getHistoryCount(serviceName, empCode)
				.map(count -> new PendingApprovalsVO(serviceName, count)).onErrorResume(error -> {
					LOGGER.error("Error getting pending approvals count for {}: {}", serviceName, error.getMessage());
					return Mono.just(new PendingApprovalsVO(serviceName, 0));
				})).doOnComplete(() -> LOGGER.info("PendingApprovalServiceImpl: getAllPendingApprovals Completed"));

	}

	public Mono<Integer> getHistoryCount(String serviceName, String empCode) {
		String serviceUrl = getServiceUrl(serviceName);

		return webClientBuilder.build().get().uri(serviceUrl + "{empCode}", empCode).retrieve()
				.bodyToMono(HistoryResponse.class).map(response -> response.getData().size());
	};

	private String getServiceUrl(String serviceName) {

		switch (serviceName) {
		case "Leave":
			return "http://localhost:8083/leave/get-all-leave-of-approver/";
		case "Leave-Cancellation":
			return "http://localhost:8083/leave/get-all-cancel-leave-of-approver/";
		case "WFH":
			return "http://localhost:8084/api/work-from-home/get-all-work-from-Home-for-approver/";
		case "WFO":
			return "http://localhost:8082/api/work-from-office/get-all-work-from-office-for-approver/";
		case "Travel":
			return "http://localhost:8086/travel/get-all-travel-for-approver/";
		case "Comp-Off":
			return "http://localhost:8000/leave/get-all-comp-off-for-approver/";
		default:
			throw new IllegalArgumentException("Invalid service name: " + serviceName);
		}
	}

}
