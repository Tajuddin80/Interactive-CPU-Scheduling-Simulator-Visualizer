# Makefile for CPU Scheduling Simulator Engine
CC = gcc
CFLAGS = -Wall -Wextra -O3 -Iengine/include -std=c99
EMCC = emcc
EMCFLAGS = -O3 -Iengine/include -std=c99 \
           -s EXPORTED_FUNCTIONS="['_run_simulation_wasm','_malloc','_free']" \
           -s EXPORTED_RUNTIME_METHODS="['ccall','cwrap']" \
           -s ALLOW_MEMORY_GROWTH=1 \
           -s MODULARIZE=1 \
           -s EXPORT_NAME="SchedulerModule"

SRC = engine/src/main.c engine/src/algorithms.c engine/src/cJSON.c
ENGINE_SRC = engine/src/algorithms.c engine/src/cJSON.c

OUT_DIR = bin
WASM_DIR = public/wasm

TARGET = $(OUT_DIR)/scheduler

.PHONY: all clean wasm test demo

all: $(TARGET)

$(TARGET): $(SRC)
	@mkdir -p $(OUT_DIR) 2>/dev/null || true
	$(CC) $(CFLAGS) $(SRC) -o $(TARGET) -lm
	@echo "Native C binary compiled successfully: $(TARGET)"

wasm: $(ENGINE_SRC)
	@mkdir -p $(WASM_DIR) 2>/dev/null || true
	$(EMCC) $(EMCFLAGS) $(ENGINE_SRC) -o $(WASM_DIR)/scheduler.js
	@echo "WASM module compiled successfully to $(WASM_DIR)/scheduler.js and scheduler.wasm"

demo: all
	./$(TARGET) --demo

clean:
	rm -rf $(OUT_DIR) $(WASM_DIR) *.o
