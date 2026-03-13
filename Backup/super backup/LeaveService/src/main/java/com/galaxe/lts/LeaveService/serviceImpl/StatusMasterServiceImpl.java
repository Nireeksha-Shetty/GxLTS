package com.galaxe.lts.LeaveService.serviceImpl;

import java.time.LocalDateTime;
import java.util.Comparator;

import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.LeaveService.LeaveServiceApplication;
import com.galaxe.lts.LeaveService.domain.LeaveCategoryMasterVO;
import com.galaxe.lts.LeaveService.domain.StatusMasterVO;
import com.galaxe.lts.LeaveService.entity.LeaveCategoryMaster;
import com.galaxe.lts.LeaveService.entity.NegetiveLeaveConfig;
import com.galaxe.lts.LeaveService.entity.StatusMaster;
import com.galaxe.lts.LeaveService.repository.LeaveCategoryMasterRepository;
import com.galaxe.lts.LeaveService.repository.NegetiveLeaveConfigRepository;
import com.galaxe.lts.LeaveService.repository.StatusMasterRepository;
import com.galaxe.lts.LeaveService.service.NegetiveLeaveConfigService;
import com.galaxe.lts.LeaveService.service.StatusMasterService;
import com.galaxe.lts.LeaveService.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class StatusMasterServiceImpl implements StatusMasterService {

	private final static org.slf4j.Logger LOGGER = LoggerFactory.getLogger(LeaveServiceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	StatusMasterRepository statusMasterRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Mono<StatusMasterVO> createStatus(StatusMasterVO statusMasterVO, String empCode) {
		LOGGER.info("StatusMasterServiceImpl : createStatus() Started");

		return statusMasterRepository.findByStatusName(statusMasterVO.getStatusName()).hasElement().flatMap(exists -> {
			if (exists) {
				statusMasterVO.setMessage("Status with same name already exists");
				return Mono.just(statusMasterVO);
			} else {
				StatusMaster statusMaster = commonMapper.mapStatusMasterFromVO(statusMasterVO);
				statusMaster.setEnabled(true);
				statusMaster.setCreatedBy(empCode);
				statusMaster.setCreatedDate(LocalDateTime.now());
				statusMaster.setLastModifiedBy(empCode);
				statusMaster.setLastModifiedDate(LocalDateTime.now());
				return statusMasterRepository.save(statusMaster).map(savedStatusMaster -> {
					statusMasterVO.setMessage("Status added successfully");
					return statusMasterVO;
				});
			}
		}).doOnTerminate(() -> {
			LOGGER.info("StatusMasterServiceImpl: createStatus() Completed");
		});
	}

	@Override
	public Mono<StatusMasterVO> editStatus(StatusMasterVO statusMasterVO, String empCode) {
		LOGGER.info("StatusMasterServiceImpl : editStatus() Started");

		return statusMasterRepository.findById(statusMasterVO.getId()).flatMap(existingStatus -> {
			if (existingStatus == null) {
				statusMasterVO.setMessage("Leave limit does not exist");
				return Mono.just(statusMasterVO);
			} else {
				return statusMasterRepository.findByStatusName(statusMasterVO.getStatusName())
						.filter(existing -> !existing.getId().equals(statusMasterVO.getId())).hasElement()
						.flatMap(exists -> {
							if (exists) {
								statusMasterVO.setMessage("Status with same name already exists");
								return Mono.just(statusMasterVO);
							} else {
								StatusMaster statusMaster = existingStatus;
								statusMaster.setStatusName(statusMasterVO.getStatusName());
								statusMaster.setStatusDesc(statusMasterVO.getStatusDesc());
								statusMaster.setRemarks(statusMasterVO.getRemarks());
								statusMaster.setLastModifiedBy(empCode);
								statusMaster.setLastModifiedDate(LocalDateTime.now());
								return statusMasterRepository.save(statusMaster).map(savedStatus -> {
									statusMasterVO.setMessage("Status updated successfully");
									return statusMasterVO;
								});
							}
						});
			}
		}).switchIfEmpty(Mono.defer(() -> {
			statusMasterVO.setMessage("Id does not exist");
			return Mono.just(statusMasterVO);
		})).doOnTerminate(() -> {
			LOGGER.info("StatusMasterServiceImpl: editStatus() Completed");
		});
	}

	@Override
	public Flux<StatusMasterVO> getAllStatus() {
		LOGGER.info("StatusMasterServiceImpl: getAllStatus() Started");

		return statusMasterRepository.findAll().filter(status -> status.isEnabled())
				.sort(Comparator.comparing(StatusMaster::getId)).flatMap(statusMaster -> {
					StatusMasterVO statusMasterVO = commonMapper.mapStatusMasterFromBO(statusMaster);
					return Mono.just(statusMasterVO);
				}).doOnTerminate(() -> {
					LOGGER.info("StatusMasterServiceImpl: getAllStatus() Completed");
				});
	}

}
