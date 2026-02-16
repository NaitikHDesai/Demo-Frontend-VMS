import React, { useRef } from "react";
import { Box, Input, Text, Tooltip, useToast } from "@chakra-ui/react";
import { LuPaperclip } from "react-icons/lu";
import { BsPaperclip } from "react-icons/bs";

function FileUploadButton({ setSelectFiles }) {
  const fileInputRef = useRef(null);
  const toast = useToast();

  // Trigger file picker
  const handleIconClick = () => {
    fileInputRef.current.click();
  };

  // Handle selected files
  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    if (!files.length) return;

    // ✅ Add files to selected state (for preview or upload)
    setSelectFiles((prev) => [...prev, ...files]);

    // ✅ Reset input so user can reselect same file again
    event.target.value = "";

    // Optional toast notification
    // toast({
    //   title: `${files.length} file(s) selected`,
    //   status: "info",
    //   duration: 2000,
    //   isClosable: true,
    // });
  };

  return (
    <>
      <Tooltip label="Add files" hasArrow>
        <Box
          as="button"
          display="flex"
          alignItems="center"
          gap={2}
          // px={3}
          // py={2}
          borderRadius="full"
          transition="background 0.2s"
          _hover={{ bg: "gray.100" }}
          _active={{ bg: "gray.200" }}
          onClick={handleIconClick}
        >
          <BsPaperclip size={18} />
          <Text fontWeight="medium" fontSize="sm">
            Add Files
          </Text>
        </Box>
      </Tooltip>

      <Input
        type="file"
        multiple
        accept="image/png, image/jpeg, image/jpg, image/webp"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileChange}
      />
    </>
  );
}

export default FileUploadButton;
