package com.galaxe.lts.LeaveService.repository;
//package com.lts.LeaveService.repository;
//
//import org.springframework.data.repository.reactive.ReactiveCrudRepository;
//
//import com.lts.LeaveService.domain.LeaveApprovalStatus;
//import com.lts.LeaveService.modal.LeaveVO;
//
//import reactor.core.publisher.Flux;
//
//public interface LeaveApprovalStatusRepository extends ReactiveCrudRepository<LeaveApprovalStatus, Integer> {
//
//	Flux<LeaveApprovalStatus> findByFkManagerIdAndManagerStatus(Integer managerId, Integer managerStatus);
//	Flux<LeaveApprovalStatus> findByFkAccountHeadIdAndAccountHeadStatus(Integer AccountHeadId, Integer AccountHeadStatus);
//	Flux<LeaveApprovalStatus> findByFkHrHeadIdAndHrHeadStatus(Integer HrHeadId, Integer HeadStatus);
//	Flux<LeaveApprovalStatus> findByFkIndiaHeadIdAndIndiaHeadStatus(Integer AccountHeadStatus, Integer IndiaHeadStatus);
//
//}
