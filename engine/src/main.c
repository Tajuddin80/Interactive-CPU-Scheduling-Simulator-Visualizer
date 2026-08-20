#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "../include/scheduler.h"
#include "../include/algorithms.h"
#include "../include/cJSON.h"

static void print_usage(const char* prog_name) {
    printf("CPU Scheduling Simulator Engine (C99)\n");
    printf("Usage:\n");
    printf("  %s --json '<JSON_PAYLOAD>'\n", prog_name);
    printf("  %s --file <path_to_json_file>\n", prog_name);
    printf("  %s --demo\n", prog_name);
}

int main(int argc, char* argv[]) {
    char* json_input = NULL;

    if (argc < 2) {
        print_usage(argv[0]);
        return 1;
    }

    for (int i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--json") == 0 && i + 1 < argc) {
            json_input = argv[++i];
        } else if (strcmp(argv[i], "--file") == 0 && i + 1 < argc) {
            FILE* f = fopen(argv[++i], "rb");
            if (!f) {
                fprintf(stderr, "Error: Could not open file %s\n", argv[i]);
                return 1;
            }
            fseek(f, 0, SEEK_END);
            long len = ftell(f);
            fseek(f, 0, SEEK_SET);
            json_input = (char*)malloc(len + 1);
            fread(json_input, 1, len, f);
            json_input[len] = '\0';
            fclose(f);
        } else if (strcmp(argv[i], "--demo") == 0) {
            json_input = "{\"algorithm\":\"RR\",\"timeQuantum\":2,\"contextSwitchOverhead\":1,\"processes\":[{\"pid\":1,\"arrival\":0,\"burst\":5,\"priority\":2},{\"pid\":2,\"arrival\":1,\"burst\":3,\"priority\":1},{\"pid\":3,\"arrival\":2,\"burst\":8,\"priority\":3}]}";
        }
    }

    if (!json_input) {
        fprintf(stderr, "Error: No valid JSON input provided.\n");
        return 1;
    }

    const char* result_json = run_simulation_wasm(json_input);
    printf("%s\n", result_json);

    return 0;
}
