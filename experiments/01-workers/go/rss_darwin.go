//go:build darwin && cgo

package main

/*
#include <mach/mach.h>

static long long currentRSS(void) {
	mach_task_basic_info_data_t info;
	mach_msg_type_number_t count = MACH_TASK_BASIC_INFO_COUNT;
	if (task_info(mach_task_self(), MACH_TASK_BASIC_INFO, (task_info_t)&info, &count) != KERN_SUCCESS)
		return -1;
	return info.resident_size;
}
*/
import "C"

// Sample current RSS after timing. getrusage's Maxrss would be a peak.
func residentMiB() any {
	n := C.currentRSS()
	if n < 0 {
		return nil
	}
	return float64(n) / (1 << 20)
}
