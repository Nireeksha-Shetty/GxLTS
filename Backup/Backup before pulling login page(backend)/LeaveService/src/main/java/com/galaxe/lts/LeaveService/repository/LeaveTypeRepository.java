package com.galaxe.lts.LeaveService.repository;
//package com.lts.LeaveService.repository;
//
//import org.springframework.data.repository.reactive.ReactiveCrudRepository;
//import org.springframework.stereotype.Repository;
//import org.springframework.web.reactive.function.client.WebClient.Builder;
//
//import com.lts.LeaveService.domain.LeaveType;
//import com.lts.LeaveService.modal.LeaveCategoryVO;
//
//import reactor.core.publisher.Flux;
//
//@Repository
//public interface LeaveTypeRepository extends ReactiveCrudRepository<LeaveType, Integer> {
//
//		Flux<LeaveType> findByFkLeaveCategoryId(Integer categoryId);
//
//		Flux<LeaveType> findByFkLeaveCategoryIdAndLeaveType(Integer fkLeaveCategoryId, String leaveType);
//
//		Flux<LeaveType> findByLeaveType(String leaveType);
//
//}
