package com.galaxe.lts.serviceImpl;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.galaxe.common.utils.mapper.CommonMapper;
import com.galaxe.lts.domain.Leave;
import com.galaxe.lts.domain.LeaveCategory;
import com.galaxe.lts.domain.LeaveStatus;
import com.galaxe.lts.domain.LeaveType;
import com.galaxe.lts.domain.Menu;
import com.galaxe.lts.domain.SubMenu;
import com.galaxe.lts.domain.User;
import com.galaxe.lts.modal.LeaveCategoryVO;
import com.galaxe.lts.modal.LeaveTypeVO;
import com.galaxe.lts.modal.LeaveVO;
import com.galaxe.lts.modal.MenuVO;
import com.galaxe.lts.repository.LeaveCategoryRepository;
import com.galaxe.lts.repository.LeaveRepository;
import com.galaxe.lts.repository.LeaveTypeRepository;
import com.galaxe.lts.repository.UserRepository;
import com.galaxe.lts.service.LeaveService;

@Service
public class LeaveServiceImpl implements LeaveService {

	static final Logger log = LogManager.getLogger(LeaveServiceImpl.class);

	@Autowired
	LeaveCategoryRepository leaveCategoryRepository;

	@Autowired
	LeaveTypeRepository leaveTypeRepository;
	
	@Autowired
	LeaveRepository leaveRepository;
	
	@Autowired
	UserRepository userRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public LeaveCategoryVO createLeaveCategory(LeaveCategoryVO leaveCategoryVO, String userName) {
		log.debug("LeaveServiceImpl : createLeaveCategory Start");

		if (leaveCategoryRepository.findByLeaveCategory(leaveCategoryVO.getLeaveCategory()).size() == 0) {
			System.out.println("entered1");
			LeaveCategory leaveCategory = commonMapper.mapFromLeaveCategoryVO(leaveCategoryVO);
			leaveCategory.setCreatedBy(userName);
			leaveCategory.setLastModifiedBy(userName);
			leaveCategory.setCreationDate(new Date());
			leaveCategory.setLastModifiedDate(new Date());
			leaveCategory.setEnabled(true);
			leaveCategory.setLeaveType(leaveCategoryVO.getLeaveType());
			leaveCategoryRepository.save(leaveCategory);
			leaveCategoryVO.setMessage("Leave category created successfully");
		} else {
			leaveCategoryVO.setMessage("Leave category already exists");
		}

		log.debug("LeaveServiceImpl : createLeaveCategory End");
		return leaveCategoryVO;
	}

	@Override
	public LeaveTypeVO createLeaveType(LeaveTypeVO leaveTypeVO, String userName) {
		log.debug("LeaveServiceImpl : createLeaveType Start");

		if (leaveTypeRepository.findByLeaveType(leaveTypeVO.getLeaveType()).size() == 0) {
			LeaveType leaveType = commonMapper.mapFromLeaveTypeVO(leaveTypeVO);
			leaveType.setCreatedBy(userName);
			leaveType.setLastModifiedBy(userName);
			leaveType.setCreationDate(new Date());
			leaveType.setLastModifiedDate(new Date());
			leaveType.setEnabled(true);
			leaveType.setLeaveCategory(leaveTypeVO.getLeaveCategory());
			leaveTypeRepository.save(leaveType);
			leaveTypeVO.setMessage("Leave type created successfully");
		} else {
			leaveTypeVO.setMessage("Leave type already exists");
		}

		log.debug("LeaveServiceImpl : createLeaveType End");
		return leaveTypeVO;
	}

	/**
	 * Get all menu details
	 */
	@Override
	public List<LeaveCategoryVO> getAllLeaveCategory() {
		log.debug("LeaveServiceImpl : getAllLeaveCategory Start");

		List<LeaveCategory> leaveCategory = leaveCategoryRepository.findAll();
		Collections.sort(leaveCategory, new Comparator<LeaveCategory>() {
			@Override
			public int compare(LeaveCategory leaveCategory1, LeaveCategory leaveCategory2) {
				return leaveCategory1.getId().compareTo(leaveCategory2.getId());
			}
		});

		log.debug("LeaveServiceImpl : getAllLeaveCategory End");
		return commonMapper.mapLeaveTCategoryFromBO(leaveCategory);
	}

	@Override
	public List<LeaveTypeVO> getAllLeaveTypeByCategory(Integer categoryId) {
		log.debug("LeaveServiceImpl : getAllLeaveTypeByCattegory Start");

		Optional<LeaveCategory> leaveCategory = leaveCategoryRepository.findById(categoryId);
		List<LeaveType> leaveType = new ArrayList<>();
		if (!leaveCategory.isEmpty()) {
			leaveType = leaveCategory.get().getLeaveType().stream().filter(e -> e.isEnabled())
					.collect(Collectors.toList());
		}

		log.debug("LeaveServiceImpl : getAllLeaveTypeByCattegory End");
		return commonMapper.mapLeaveTypeFromBO(leaveType);
	}

	@Override
	public LeaveVO addLeave(LeaveVO leaveVO) {
		log.debug("LeaveServiceImpl : addLeave Start");
		
			System.out.println(leaveVO);
			Leave leave = commonMapper.mapFromLeaveVO(leaveVO);
			leave.setStatus(LeaveStatus.SUBMITTED);
			User user = userRepository.findByEmail(leaveVO.getUsername()).get(0);
			leave.setUser(user);
			leaveRepository.save(leave);
			leaveVO.setMessage("Leave added successfully");

		log.debug("LeaveServiceImpl : addLeave End");
		return leaveVO;
	}

	@Override
	public List<Leave> getAllLeaveOfUser(String userName) {
		log.debug("LeaveServiceImpl : getAllLeaveOfUser Start");
		
		List<User> user = userRepository.findByEmail(userName);
		
			List<Leave> leaves = leaveRepository.findByUser(user.get(0));

		
		log.debug("LeaveServiceImpl : getAllLeaveOfUser End");
		return leaves;
	}
}
