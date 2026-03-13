package com.galaxe.lts.holidayservice.controller;

import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.codec.multipart.FilePart;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.galaxe.lts.holidayservice.HolidayserviceApplication;
import com.galaxe.lts.holidayservice.domain.APIResponse;
import com.galaxe.lts.holidayservice.domain.HolidayVO;
import com.galaxe.lts.holidayservice.helper.Helper;
import com.galaxe.lts.holidayservice.service.HolidayService;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/holiday")
//@CrossOrigin("*")
public class HolidayController {

	private final static Logger LOGGER = LoggerFactory.getLogger(HolidayserviceApplication.class);

	@Autowired
	HolidayService holidayService;

	@PostMapping("/add-holiday/{empCode}")
	public Mono<APIResponse> createHoliday(@RequestBody HolidayVO holidayVO, @PathVariable("empCode") String empCode) {
		LOGGER.info("HolidayController: createHoliday() Started");

		return holidayService.createHoliday(holidayVO, empCode).map(response -> {
			LOGGER.info("HolidayController: createHoliday() Completed");
			return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to create holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: createHoliday() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@GetMapping("/get-all-holiday")
	public Mono<APIResponse> getAllHoliday() {
		LOGGER.info("HolidayController: getAllHoliday() Started");

		return holidayService.getAllHoliday().collectList().map(response -> {
			LOGGER.info("HolidayController: getAllHoliday() Completed");
			return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully",
					response);
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to retrieve holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: getAllHoliday() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@PostMapping("/update-holiday/{empCode}")
	public Mono<APIResponse> updateHoliday(@RequestBody HolidayVO holidayVO, @PathVariable("empCode") String empCode) {
		LOGGER.info("HolidayController: updateHoliday() Started");

		return holidayService.updateHoliday(holidayVO, empCode).map(response -> {
			LOGGER.info("HolidayController: updateHoliday() Completed");
			return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to update holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: updateHoliday() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@GetMapping("/get-all-optional-holiday-admin")
	public Mono<APIResponse> getAllOptionalHolidayForAdmin() {
		LOGGER.info("HolidayController: getAllOptionalHolidayForAdmin() Started");

		return holidayService.getAllOptionalHolidayForAdmin().collectList().map(response -> {
			LOGGER.info("HolidayController: getAllOptionalHolidayForAdmin() Completed");
			return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully",
					response);
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to retrieve holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: getAllOptionalHolidayForAdmin() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@GetMapping("/get-all-mandatory-holiday-admin")
	public Mono<APIResponse> getAllMandatoryHolidayForAdmin() {
		LOGGER.info("HolidayController: getAllMandatoryHolidayForAdmin() Started");

		return holidayService.getAllMandatoryHolidayForAdmin().collectList().map(response -> {
			LOGGER.info("HolidayController: getAllMandatoryHolidayForAdmin() Completed");
			return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully",
					response);
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to retrieve holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: getAllMandatoryHolidayForAdmin() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@PostMapping("/filter-holiday")
	public Mono<APIResponse> filterHoliday(@RequestBody HolidayVO holidayVO) {
		LOGGER.info("HolidayController: filterHoliday() Started");

		return holidayService.filterHoliday(holidayVO).collectList().map(response -> {
			LOGGER.info("HolidayController: filterHoliday() Completed");
			return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully",
					response);
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to retrieve holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: filterHoliday() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@PostMapping("/filter-holiday-with-type")
	public Mono<APIResponse> filterHolidayWithType(@RequestBody HolidayVO holidayVO) {
		LOGGER.info("HolidayController: filterHolidayWithType() Started");

		return holidayService.filterHolidayWithType(holidayVO).collectList().map(response -> {
			LOGGER.info("HolidayController: filterHolidayWithType() Completed");
			return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully",
					response);
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to retrieve holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: filterHolidayWithType() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@PostMapping("/filter-holiday-without-type")
	public Mono<APIResponse> filterHolidayWithoutType(@RequestBody HolidayVO holidayVO) {
		LOGGER.info("HolidayController: filterHolidayWithoutType() Started");
		return holidayService.filterHolidayWithoutType(holidayVO).collectList().map(response -> {
			LOGGER.info("HolidayController: filterHolidayWithoutType() Completed");
			return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully",
					response);
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to retrieve holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: filterHolidayWithoutType() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@GetMapping("/is-optional-holiday-selected/{empCode}")
	public Mono<APIResponse> isOptionalHolidaySelected(@PathVariable("empCode") String empCode) {
		LOGGER.info("HolidayController: isOptionalHolidaySelected() Started");

		return holidayService.isOptionalHolidaySelected(empCode).map(response -> {
			LOGGER.info("HolidayController: isOptionalHolidaySelected() Completed");
			return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully",
					response);
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to retrieve holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: isOptionalHolidaySelected() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@GetMapping("/get-no-of-optional-holiday-to-be-selected/{empCode}")
	public Mono<APIResponse> getNumberOfOptionalHolidayToBeSelected(@PathVariable("empCode") String empCode) {
		LOGGER.info("HolidayController: getNumberOfOptionalHolidayToBeSelected() Started");

		return holidayService.getNumberOfOptionalHolidayToBeSelected(empCode).map(response -> {
			LOGGER.info("HolidayController: getNumberOfOptionalHolidayToBeSelected() Completed");
			return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully",
					response);
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to retrieve holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: getNumberOfOptionalHolidayToBeSelected() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@GetMapping("/get-all-optional-holiday/{empCode}")
	public Mono<APIResponse> getAllOptionalHolidayForUser(@PathVariable("empCode") String empCode) {
		LOGGER.info("HolidayController: getAllOptionalHolidayForUser() Started");

		return holidayService.getAllOptionalHolidayForUser(empCode).collectList().map(response -> {
			LOGGER.info("HolidayController: getAllOptionalHolidayForUser() Completed");
			return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully",
					response);
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to retrieve holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: getAllOptionalHolidayForUser() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@GetMapping("/get-all-non-optional-holiday/{empCode}")
	public Mono<APIResponse> getAllNonOptionalHolidayForUser(@PathVariable("empCode") String empCode) {
		LOGGER.info("HolidayController: getAllNonOptionalHolidayForUser() Started");

		return holidayService.getAllNonOptionalHolidayForUser(empCode).collectList().map(response -> {
			LOGGER.info("HolidayController: getAllNonOptionalHolidayForUser() Completed");
			return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully",
					response);
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to retrieve holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: getAllNonOptionalHolidayForUser() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@GetMapping("/get-all-user-holiday/{empCode}/{year}")
	public Mono<APIResponse> getAllHolidayForUser(@PathVariable("empCode") String empCode,
			@PathVariable("year") Integer year) {
		LOGGER.info("HolidayController: getAllHolidayForUser() Started");

		return holidayService.getAllHolidayForUser(empCode, year).collectList().map(response -> {
			LOGGER.info("HolidayController: getAllHolidayForUser() Completed");
			return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully",
					response);
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to retrieve holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: getAllHolidayForUser() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@GetMapping("/get-all-user-holiday-for-all-year/{empCode}")
	public Mono<APIResponse> getAllHolidayForUserWithoutYear(@PathVariable("empCode") String empCode) {
		LOGGER.info("HolidayController: getAllHolidayForUserWithoutYear() Started");

		return holidayService.getAllHolidayForUserWithoutYear(empCode).collectList().map(response -> {
			LOGGER.info("HolidayController: getAllHolidayForUserWithoutYear() Completed");
			return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully",
					response);
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to retrieve holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: getAllHolidayForUserWithoutYear() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@PostMapping("/select-optional-holiday/{empCode}")
	public Mono<APIResponse> selectOptionalHolidayForUser(@RequestBody List<HolidayVO> holidayVO,
			@PathVariable("empCode") String empCode) {
		LOGGER.info("HolidayController: selectOptionalHolidayForUser() Started");

		return holidayService.selectOptionalHolidayForUser(holidayVO, empCode).collectList().map(response -> {
			LOGGER.info("HolidayController: selectOptionalHolidayForUser() Completed");
			return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(),
					"Optional holiday selected successfully");
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to select optional holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: selectOptionalHolidayForUser() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@PostMapping("/delete-holiday/{empCode}")
	public Mono<APIResponse> deleteHoliday(@RequestBody HolidayVO holidayVO, @PathVariable("empCode") String empCode) {
		LOGGER.info("HolidayController: deleteHoliday() Started");

		return holidayService.deleteHoliday(holidayVO, empCode).map(response -> {
			LOGGER.info("HolidayController: deleteHoliday() Completed");
			return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), response.getMessage());
		}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
				"Failed to delete holiday")).onErrorResume(exception -> {
					LOGGER.error("HolidayController: deleteHoliday() Error", exception);
					return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
							HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
				});
	}

	@PostMapping(value = "/upload/{empCode}/{year}", consumes = "multipart/form-data")
	public Mono<APIResponse> uploadHoliday(@RequestPart("file") Mono<FilePart> filePartMono,
			@PathVariable("empCode") String empCode, @PathVariable("year") Integer year) {

		LOGGER.info("HolidayController: uploadHoliday() Started");

		return filePartMono.flatMap(filePart -> {
			if (Helper.checkExcelFormat(filePart.filename())) {
				return holidayService.uploadHoliday(filePart, empCode, year).map(response -> {
					System.out.println(response);
					LOGGER.info("HolidayController: uploadHoliday() Completed");
					return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(),
							response.getMessage());
				}).defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
						"Failed to upload holiday"));
			} else {
				return Mono.just(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(),
						"Invalid file format. Please uploadHoliday an Excel file."));
			}
		}).onErrorResume(error -> {
			LOGGER.error("HolidayController: uploadHoliday() Error", error);
			return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
					HttpStatus.INTERNAL_SERVER_ERROR.name(), error.getClass().getSimpleName()));
		});
	}

//	@PostMapping("/add-optional-holiday/{empCode}")
//	public Mono<APIResponse> createOptionalHoliday(@RequestBody List<HolidayVO> holidayVO, @PathVariable("empCode") String empCode) {
//	    LOGGER.info("HolidayController: createOptionalHoliday() Started");
//
//	    return holidayService.createOptionalHoliday(holidayVO, empCode)
//	            .map(response -> {
//	                LOGGER.info("HolidayController: createOptionalHoliday() Completed");
//	                return APIResponse.successWithMessage(HttpStatus.OK.value(), HttpStatus.OK.name(), "Optional holiday created successfully");
//	            })
//	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to add optional holiday"))
//	            .onErrorResume(exception -> {
//	                LOGGER.error("HolidayController: createOptionalHoliday() Error", exception);
//	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
//	            });
//	}
//	

//	

//	
//	

//	
//	

//	
//	@GetMapping("/get-all-non-optional-holiday")
//	public Mono<APIResponse> getAllNonOptionalHolidayForUser() {
//	    LOGGER.info("HolidayController: getAllNonOptionalHolidayForUser() Started");
//
//	    return holidayService.getAllNonOptionalHolidayForUser().collectList()
//	            .map(response -> {
//	                LOGGER.info("HolidayController: getAllNonOptionalHolidayForUser() Completed");
//	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully", response);
//	            })
//	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve holiday"))
//	            .onErrorResume(exception -> {
//	                LOGGER.error("HolidayController: getAllNonOptionalHolidayForUser() Error", exception);
//	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
//	            });
//	}
//	

//	

//	
//	@GetMapping("/get-all-selected-optional-holiday/{empCode}")
//	public Mono<APIResponse> getAllSelectedOptionalHolidayForUser(@PathVariable("empCode") String empCode) {
//	    LOGGER.info("HolidayController: getAllSelectedOptionalHolidayForUser() Started");
//
//	    return holidayService.getAllSelectedOptionalHolidayForUser(empCode).collectList()
//	            .map(response -> {
//	                LOGGER.info("HolidayController: getAllSelectedOptionalHolidayForUser() Completed");
//	                return APIResponse.success(HttpStatus.OK.value(), HttpStatus.OK.name(), "Holiday retrieved successfully", response);
//	            })
//	            .defaultIfEmpty(APIResponse.error(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Failed to retrieve holiday"))
//	            .onErrorResume(exception -> {
//	                LOGGER.error("HolidayController: getAllSelectedOptionalHolidayForUser() Error", exception);
//	                return Mono.just(APIResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), HttpStatus.INTERNAL_SERVER_ERROR.name(), exception.getClass().getSimpleName()));
//	            });
//	}

}
